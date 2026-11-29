package com.gaia.baseball;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** Updates a single self-contained HTML file. Never modifies saves or the bundled fallback. */
final class GameUpdateStore {
    static final long MAX_BYTES = 80L * 1024 * 1024;
    private final File dir, html, etag;
    GameUpdateStore(File dir) {
        this.dir = dir;
        html = new File(dir, "index.html");
        etag = new File(dir, "etag.txt");
    }
    File cachedHtml() { return html.isFile() && html.length() > 0 ? html : null; }
    private String readEtag() {
        if (cachedHtml() == null || !etag.isFile() || etag.length() > 4096) return "";
        try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(etag), StandardCharsets.UTF_8))) {
            String value = r.readLine(); return value == null ? "" : value;
        } catch (IOException e) { return ""; }
    }
    private void writeEtag(String value) {
        if (value == null || value.length() > 4096 || value.contains("\n") || value.contains("\r")) return;
        try (FileOutputStream out = new FileOutputStream(etag)) {
            out.write(value.getBytes(StandardCharsets.UTF_8));
        } catch (IOException ignored) { }
    }
    private static void validate(File file) throws IOException {
        long size = file.length();
        if (size < 1024 || size > MAX_BYTES) throw new IOException("Invalid HTML size");
        try (RandomAccessFile r = new RandomAccessFile(file, "r")) {
            byte[] first = new byte[(int)Math.min(1024,size)]; r.readFully(first);
            String head = new String(first, StandardCharsets.UTF_8).replace("\ufeff", "").trim().toLowerCase(Locale.ROOT);
            if (!(head.startsWith("<!doctype html") || head.startsWith("<html"))) throw new IOException("Not HTML");
            byte[] last = new byte[(int)Math.min(8192,size)]; r.seek(size-last.length); r.readFully(last);
            if (!new String(last,StandardCharsets.UTF_8).trim().toLowerCase(Locale.ROOT).endsWith("</html>")) throw new IOException("Incomplete HTML");
        }
    }
    /** Production caller supplies a fixed HTTPS URL. Returns false for HTTP 304. */
    synchronized boolean refresh(URL url) throws IOException {
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No update directory");
        File pending = new File(dir, "index.pending");
        if (pending.exists() && !pending.delete()) throw new IOException("Cannot clear pending download");
        HttpURLConnection c = (HttpURLConnection)url.openConnection();
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(4000);
        c.setReadTimeout(8000);
        c.setUseCaches(false);
        c.setRequestProperty("Accept-Encoding", "identity");
        c.setRequestProperty("Cache-Control", "no-cache");
        String oldTag = readEtag();
        if (!oldTag.isEmpty()) c.setRequestProperty("If-None-Match", oldTag);
        try {
            int status = c.getResponseCode();
            if (status == 304 && cachedHtml() != null) return false;
            if (status != 200) throw new IOException("HTTP " + status);
            long length = -1;
            try { length = Long.parseLong(c.getHeaderField("Content-Length")); } catch (NumberFormatException ignored) { }
            if (length > MAX_BYTES) throw new IOException("Update too large");
            long start = System.nanoTime(), total = 0;
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(pending)) {
                byte[] buffer = new byte[65536]; int n;
                while ((n = in.read(buffer)) != -1) {
                    total += n;
                    if (total > MAX_BYTES || System.nanoTime()-start > 45000000000L) throw new IOException("Update limit reached");
                    out.write(buffer,0,n);
                }
                out.getFD().sync();
            }
            if (length >= 0 && total != length) throw new IOException("Incomplete response");
            validate(pending);
            // Both files are in the same directory: Android/Linux rename replaces atomically.
            if (!pending.renameTo(html)) throw new IOException("Cannot install update");
            // Stale metadata only causes a redundant download, not a lost save.
            if (etag.exists()) etag.delete();
            writeEtag(c.getHeaderField("ETag"));
            return true;
        } finally {
            c.disconnect();
            if (pending.exists()) pending.delete();
        }
    }
}
