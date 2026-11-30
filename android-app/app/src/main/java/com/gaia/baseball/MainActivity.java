package com.gaia.baseball;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;
import android.content.Context;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.view.Gravity;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.net.URL;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/assets/index.html";
    private static final String UPDATE_URL = "https://raw.githubusercontent.com/Alix1211/Gaia-baseball/main/game-update/index.html";
    private volatile File activeHtml;
    private WebView game;
    private FrameLayout root;
    private View fullscreenView;
    private WebChromeClient.CustomViewCallback fullscreenCallback;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xff0b1620);
        game = new WebView(this);
        game.setBackgroundColor(0xff0b1620);
        root.addView(game, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        WebSettings s = game.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.addJavascriptInterface(new HapticsBridge(), "GaiaHaptics");
        game.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (HOME.equals(request.getUrl().toString())) {
                    try {
                        InputStream input;
                        File selected = activeHtml;
                        try { input = selected != null ? new FileInputStream(selected) : getAssets().open("index.html"); }
                        catch (IOException e) { input = getAssets().open("index.html"); }
                        return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                            Collections.singletonMap("Cache-Control", "no-store"), input);
                    } catch (IOException e) {
                        return new WebResourceResponse("text/plain", "UTF-8", null);
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }
        });
        game.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View view, CustomViewCallback callback) {
                if (fullscreenView != null) { callback.onCustomViewHidden(); return; }
                fullscreenView = view;
                fullscreenCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(-1, -1));
                game.setVisibility(View.INVISIBLE);
                immersive();
            }
            @Override public void onHideCustomView() { exitCustomView(); }
        });
        immersive();
        final TextView loading = new TextView(this);
        loading.setText("게임 업데이트 확인 중…");
        loading.setTextColor(0xffffffff);
        loading.setGravity(Gravity.CENTER);
        loading.setTextSize(18);
        root.addView(loading, new FrameLayout.LayoutParams(-1, -1));
        new Thread(() -> {
            GameUpdateStore store = new GameUpdateStore(new File(getFilesDir(), "gaia-updates"));
            try { store.refresh(new URL(UPDATE_URL)); }
            catch (Exception e) { android.util.Log.w("GAIA", "Update unavailable; using offline copy", e); }
            activeHtml = store.cachedHtml();
            runOnUiThread(() -> {
                if (game == null || isFinishing() || isDestroyed()) return;
                root.removeView(loading);
                game.loadUrl(HOME);
                immersive();
            });
        }, "gaia-update").start();
    }
    private volatile boolean foreground;
    private long lastPulse = -1000;
    private int lastPulseMs;
    private Vibrator vibrator() {
        if (Build.VERSION.SDK_INT >= 31) {
            VibratorManager manager = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return manager == null ? null : manager.getDefaultVibrator();
        }
        return (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
    }
    private final class HapticsBridge {
        @JavascriptInterface public void pulse(int ms) {
            if (ms != 10 && ms != 22 && ms != 30 && ms != 32 && ms != 36 && ms != 42 && ms != 45 && ms != 65 && ms != 100) return;
            runOnUiThread(() -> {
                if (!foreground || game == null || isFinishing() || isDestroyed() || !HOME.equals(game.getUrl())) return;
                long now = SystemClock.elapsedRealtime();
                if (now - lastPulse < 75 && ms <= lastPulseMs) return;
                try {
                    Vibrator v = vibrator();
                    if (v == null || !v.hasVibrator()) return;
                    lastPulse = now; lastPulseMs = ms;
                    if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
                    else v.vibrate(ms);
                } catch (RuntimeException ignored) { }
            });
        }
    }
    private void exitCustomView() {
        if (fullscreenView == null) return;
        root.removeView(fullscreenView);
        fullscreenView = null;
        game.setVisibility(View.VISIBLE);
        WebChromeClient.CustomViewCallback callback = fullscreenCallback;
        fullscreenCallback = null;
        if (callback != null) callback.onCustomViewHidden();
        immersive();
    }
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }
    @Override protected void onPause() {
        foreground = false;
        try { Vibrator v = vibrator(); if (v != null) v.cancel(); } catch (RuntimeException ignored) {}
        super.onPause();
        if (game != null) {
            game.onPause();
            game.pauseTimers();
        }
    }
    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        if (game != null) { game.resumeTimers(); game.onResume(); }
        immersive();
    }
    @Override public void onBackPressed() {
        if (fullscreenView != null) exitCustomView();
        else new android.app.AlertDialog.Builder(this).setMessage("게임을 종료하시겠습니까?")
            .setNegativeButton("계속", null).setPositiveButton("종료", (dialog, which) -> finish()).show();
    }
    @Override protected void onDestroy() {
        if (fullscreenView != null) exitCustomView();
        if (game != null) { game.removeJavascriptInterface("GaiaHaptics"); root.removeView(game); game.destroy(); game = null; }
        super.onDestroy();
    }
}
