package com.nekolover.read;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends AppCompatActivity {
    private static final String LOCAL_BOOK_HOST = "neko-local.book";
    private static final int MAX_SCAN_DEPTH = 10;
    private static final int MAX_SCAN_BOOKS = 2000;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
        registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (filePathCallback == null) return;
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(result.getResultCode(), result.getData());
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        });

    private final ActivityResultLauncher<Intent> manageAllFilesLauncher =
        registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            notifyStoragePermissionChanged(hasExternalStoragePermission());
        });

    private final ActivityResultLauncher<String> readStoragePermissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
            notifyStoragePermissionChanged(Boolean.TRUE.equals(granted) || hasExternalStoragePermission());
        });

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webview);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);

        // Dark background styling
        webView.setBackgroundColor(0xFF121019);

        webView.addJavascriptInterface(new NekoAndroidStorageInterface(), "NekoAndroidStorage");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && LOCAL_BOOK_HOST.equalsIgnoreCase(uri.getHost())) {
                    return handleLocalBookRequest(request, uri);
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String url = uri != null ? uri.toString() : "";
                return handleExternalNavigation(url);
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleExternalNavigation(url);
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                WebView webView,
                ValueCallback<Uri[]> filePathCallback,
                FileChooserParams fileChooserParams
            ) {
                if (MainActivity.this.filePathCallback != null) {
                    MainActivity.this.filePathCallback.onReceiveValue(null);
                }
                MainActivity.this.filePathCallback = filePathCallback;

                try {
                    Intent intent = fileChooserParams.createIntent();
                    fileChooserLauncher.launch(intent);
                    return true;
                } catch (Exception e) {
                    MainActivity.this.filePathCallback = null;
                    return false;
                }
            }

            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                WebView tempWebView = new WebView(view.getContext());
                tempWebView.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                        String targetUrl = req.getUrl() != null ? req.getUrl().toString() : "";
                        openInExternalApp(targetUrl);
                        return true;
                    }
                });
                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(tempWebView);
                resultMsg.sendToTarget();
                return true;
            }
        });

        // Load offline bundled application
        webView.loadUrl("file:///android_asset/dist/index.html");
    }

    private boolean hasExternalStoragePermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            return Environment.isExternalStorageManager();
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            return ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE)
                == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    private void notifyStoragePermissionChanged(boolean granted) {
        if (webView == null) return;
        final String script = "window.dispatchEvent(new CustomEvent('neko-android-storage-permission', { detail: { granted: "
            + (granted ? "true" : "false") + " } }));";
        webView.post(() -> webView.evaluateJavascript(script, null));
    }

    private boolean isSupportedBookExtension(String lowerName) {
        return lowerName.endsWith(".pdf")
            || lowerName.endsWith(".epub")
            || lowerName.endsWith(".txt")
            || lowerName.endsWith(".md");
    }

    private String getMimeTypeForName(String lowerName) {
        if (lowerName.endsWith(".pdf")) return "application/pdf";
        if (lowerName.endsWith(".epub")) return "application/epub+zip";
        if (lowerName.endsWith(".md")) return "text/markdown";
        return "text/plain";
    }

    private WebResourceResponse handleLocalBookRequest(WebResourceRequest request, Uri uri) {
        Map<String, String> corsHeaders = new HashMap<>();
        corsHeaders.put("Access-Control-Allow-Origin", "*");
        corsHeaders.put("Access-Control-Allow-Methods", "GET, OPTIONS");
        corsHeaders.put("Access-Control-Allow-Headers", "*");

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return new WebResourceResponse(
                "text/plain",
                "utf-8",
                204,
                "No Content",
                corsHeaders,
                new ByteArrayInputStream(new byte[0])
            );
        }

        if (!hasExternalStoragePermission()) {
            return new WebResourceResponse(
                "text/plain",
                "utf-8",
                403,
                "Forbidden",
                corsHeaders,
                new ByteArrayInputStream(new byte[0])
            );
        }

        String requestedPath = uri.getQueryParameter("path");
        if (requestedPath == null || requestedPath.isEmpty()) {
            return new WebResourceResponse(
                "text/plain",
                "utf-8",
                400,
                "Bad Request",
                corsHeaders,
                new ByteArrayInputStream(new byte[0])
            );
        }

        try {
            File storageRoot = Environment.getExternalStorageDirectory();
            String rootCanonical = storageRoot.getCanonicalPath();
            File targetFile = new File(requestedPath);
            String targetCanonical = targetFile.getCanonicalPath();

            if (!targetCanonical.startsWith(rootCanonical + File.separator)) {
                return new WebResourceResponse(
                    "text/plain",
                    "utf-8",
                    403,
                    "Forbidden",
                    corsHeaders,
                    new ByteArrayInputStream(new byte[0])
                );
            }

            String lowerName = targetFile.getName().toLowerCase(Locale.ROOT);
            if (!isSupportedBookExtension(lowerName) || !targetFile.isFile() || !targetFile.canRead()) {
                return new WebResourceResponse(
                    "text/plain",
                    "utf-8",
                    404,
                    "Not Found",
                    corsHeaders,
                    new ByteArrayInputStream(new byte[0])
                );
            }

            corsHeaders.put("Content-Length", String.valueOf(targetFile.length()));
            FileInputStream fis = new FileInputStream(targetFile);
            return new WebResourceResponse(getMimeTypeForName(lowerName), null, 200, "OK", corsHeaders, fis);
        } catch (IOException e) {
            return new WebResourceResponse(
                "text/plain",
                "utf-8",
                500,
                "Server Error",
                corsHeaders,
                new ByteArrayInputStream(new byte[0])
            );
        }
    }

    public class NekoAndroidStorageInterface {
        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }

        @JavascriptInterface
        public boolean hasStoragePermission() {
            return hasExternalStoragePermission();
        }

        @JavascriptInterface
        public void requestStoragePermission() {
            runOnUiThread(() -> {
                if (hasExternalStoragePermission()) {
                    notifyStoragePermissionChanged(true);
                    return;
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    try {
                        Intent intent = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION);
                        intent.setData(Uri.parse("package:" + getPackageName()));
                        manageAllFilesLauncher.launch(intent);
                    } catch (Exception e) {
                        try {
                            Intent fallback = new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION);
                            manageAllFilesLauncher.launch(fallback);
                        } catch (Exception ignored) {
                            notifyStoragePermissionChanged(false);
                        }
                    }
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    readStoragePermissionLauncher.launch(Manifest.permission.READ_EXTERNAL_STORAGE);
                } else {
                    notifyStoragePermissionChanged(true);
                }
            });
        }

        @JavascriptInterface
        public String scanBooks() {
            if (!hasExternalStoragePermission()) {
                return "[]";
            }
            JSONArray results = new JSONArray();
            Set<String> seenPaths = new HashSet<>();
            Set<String> skipDirs = new HashSet<>();
            skipDirs.add("android");
            skipDirs.add(".thumbnails");
            skipDirs.add("node_modules");
            skipDirs.add("__macosx");

            File root = Environment.getExternalStorageDirectory();
            scanDirectoryRecursive(root, 0, results, seenPaths, skipDirs);
            return results.toString();
        }

        private void scanDirectoryRecursive(
            File dir,
            int depth,
            JSONArray results,
            Set<String> seenPaths,
            Set<String> skipDirs
        ) {
            if (dir == null || depth > MAX_SCAN_DEPTH || results.length() >= MAX_SCAN_BOOKS) {
                return;
            }
            File[] children = dir.listFiles();
            if (children == null) return;

            for (File child : children) {
                if (results.length() >= MAX_SCAN_BOOKS) break;
                String name = child.getName();
                if (name == null || name.isEmpty() || name.startsWith(".")) continue;
                String lower = name.toLowerCase(Locale.ROOT);

                if (child.isDirectory()) {
                    if (!skipDirs.contains(lower)) {
                        scanDirectoryRecursive(child, depth + 1, results, seenPaths, skipDirs);
                    }
                } else if (child.isFile() && child.canRead() && child.length() > 0 && isSupportedBookExtension(lower)) {
                    try {
                        String canonical = child.getCanonicalPath();
                        if (seenPaths.add(canonical)) {
                            JSONObject obj = new JSONObject();
                            obj.put("name", name);
                            obj.put("path", canonical);
                            obj.put("size", child.length());
                            obj.put("lastModified", child.lastModified());
                            results.put(obj);
                        }
                    } catch (Exception ignored) {
                    }
                }
            }
        }
    }

    private boolean handleExternalNavigation(String url) {
        if (url == null || url.isEmpty()) return false;
        if (url.startsWith("mailto:") || url.startsWith("tel:") || url.startsWith("intent:") || url.startsWith("paypal:") || url.contains("paypal.com")) {
            openInExternalApp(url);
            return true;
        }
        return false;
    }

    private void openInExternalApp(String url) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            startActivity(intent);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}

