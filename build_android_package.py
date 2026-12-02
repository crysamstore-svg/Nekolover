import os
import zipfile
import shutil

ROOT_DIR = os.path.abspath(os.path.dirname(__file__))
ANDROID_DIR = os.path.join(ROOT_DIR, "android-project")
ZIP_DEST = os.path.join(ROOT_DIR, "public", "NekoLoverRead-Android-Package.zip")

if os.path.exists(ANDROID_DIR):
    shutil.rmtree(ANDROID_DIR)

# Directory Structure
dirs = [
    "app/src/main/java/com/nekolover/read",
    "app/src/main/res/layout",
    "app/src/main/res/values",
    "app/src/main/res/mipmap-hdpi",
    "app/src/main/res/mipmap-xhdpi",
    "app/src/main/res/mipmap-xxhdpi",
    "app/src/main/res/mipmap-xxxhdpi",
    "app/src/main/assets/dist",
    "gradle/wrapper"
]

for d in dirs:
    os.makedirs(os.path.join(ANDROID_DIR, d), exist_ok=True)

# 1. AndroidManifest.xml
manifest_content = """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.nekolover.read">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE" />

    <application
        android:allowBackup="false"
        android:fullBackupContent="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher"
        android:supportsRtl="true"
        android:theme="@style/AppTheme"
        android:usesCleartextTraffic="false">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
"""
with open(os.path.join(ANDROID_DIR, "app/src/main/AndroidManifest.xml"), "w", encoding="utf-8") as f:
    f.write(manifest_content)

# 2. MainActivity.java
main_activity_content = r"""package com.nekolover.read;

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
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends AppCompatActivity {
    private static final String APP_ASSET_HOST = "neko-app.local";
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

        View rootContainer = findViewById(R.id.root_container);
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        webView = findViewById(R.id.webview);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) == 0) {
            WebView.setWebContentsDebuggingEnabled(false);
        }
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setGeolocationEnabled(false);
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
                String host = uri != null ? uri.getHost() : null;
                if (APP_ASSET_HOST.equalsIgnoreCase(host)) {
                    return handleAppAssetRequest(uri);
                }
                if (LOCAL_BOOK_HOST.equalsIgnoreCase(host)) {
                    return handleLocalBookRequest(request, uri);
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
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
                        String targetUrl = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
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

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });

        // Load offline bundled application over virtual HTTPS origin so root /assets/ & ES modules resolve cleanly
        webView.loadUrl("https://" + APP_ASSET_HOST + "/index.html");
    }

    private String getMimeTypeForAsset(String lowerPath) {
        if (lowerPath.endsWith(".html")) return "text/html";
        if (lowerPath.endsWith(".js") || lowerPath.endsWith(".mjs")) return "application/javascript";
        if (lowerPath.endsWith(".css")) return "text/css";
        if (lowerPath.endsWith(".json") || lowerPath.endsWith(".webmanifest")) return "application/json";
        if (lowerPath.endsWith(".png")) return "image/png";
        if (lowerPath.endsWith(".jpg") || lowerPath.endsWith(".jpeg")) return "image/jpeg";
        if (lowerPath.endsWith(".webp")) return "image/webp";
        if (lowerPath.endsWith(".svg")) return "image/svg+xml";
        if (lowerPath.endsWith(".woff2")) return "font/woff2";
        if (lowerPath.endsWith(".woff")) return "font/woff";
        if (lowerPath.endsWith(".ttf")) return "font/ttf";
        if (lowerPath.endsWith(".xml")) return "application/xml";
        if (lowerPath.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    private WebResourceResponse handleAppAssetRequest(Uri uri) {
        String rawPath = uri.getPath();
        if (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) {
            rawPath = "/index.html";
        }
        String relPath = rawPath.startsWith("/") ? rawPath.substring(1) : rawPath;
        if (relPath.contains("..") || relPath.contains("\\")) {
            return new WebResourceResponse("text/plain", "utf-8", 403, "Forbidden", null, new ByteArrayInputStream(new byte[0]));
        }
        if ("sw.js".equals(relPath) || relPath.startsWith("workbox-")) {
            return new WebResourceResponse("application/javascript", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }

        try {
            InputStream stream = getAssets().open("dist/" + relPath);
            String mime = getMimeTypeForAsset(relPath.toLowerCase(Locale.ROOT));
            String encoding = (mime.startsWith("text/") || mime.equals("application/javascript") || mime.equals("application/json")) ? "utf-8" : null;
            return new WebResourceResponse(mime, encoding, 200, "OK", null, stream);
        } catch (IOException notFound) {
            if (!relPath.contains(".")) {
                try {
                    InputStream indexStream = getAssets().open("dist/index.html");
                    return new WebResourceResponse("text/html", "utf-8", 200, "OK", null, indexStream);
                } catch (IOException ignored) {
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }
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

    private boolean isTrustedAppWebViewUrl() {
        if (webView == null) return false;
        final String[] urlHolder = new String[1];
        if (android.os.Looper.myLooper() == android.os.Looper.getMainLooper()) {
            urlHolder[0] = webView.getUrl();
        } else {
            final java.util.concurrent.CountDownLatch latch = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(() -> {
                urlHolder[0] = webView.getUrl();
                latch.countDown();
            });
            try {
                latch.await(1500, java.util.concurrent.TimeUnit.MILLISECONDS);
            } catch (InterruptedException ignored) {
                return false;
            }
        }
        String currentUrl = urlHolder[0];
        return currentUrl != null && currentUrl.startsWith("https://" + APP_ASSET_HOST + "/");
    }

    private WebResourceResponse handleLocalBookRequest(WebResourceRequest request, Uri uri) {
        String appOrigin = "https://" + APP_ASSET_HOST;
        Map<String, String> corsHeaders = new HashMap<>();
        corsHeaders.put("Access-Control-Allow-Origin", appOrigin);
        corsHeaders.put("Vary", "Origin");
        corsHeaders.put("Access-Control-Allow-Methods", "GET, OPTIONS");
        corsHeaders.put("Access-Control-Allow-Headers", "Content-Type");

        Map<String, String> reqHeaders = request.getRequestHeaders();
        String originHeader = reqHeaders != null ? reqHeaders.get("Origin") : null;
        if (originHeader == null && reqHeaders != null) {
            originHeader = reqHeaders.get("origin");
        }
        if ((originHeader != null && !appOrigin.equalsIgnoreCase(originHeader)) || request.isForMainFrame()) {
            return new WebResourceResponse(
                "text/plain",
                "utf-8",
                403,
                "Forbidden",
                corsHeaders,
                new ByteArrayInputStream(new byte[0])
            );
        }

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
            return isTrustedAppWebViewUrl();
        }

        @JavascriptInterface
        public boolean hasStoragePermission() {
            if (!isTrustedAppWebViewUrl()) return false;
            return hasExternalStoragePermission();
        }

        @JavascriptInterface
        public void requestStoragePermission() {
            if (!isTrustedAppWebViewUrl()) return;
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
            if (!isTrustedAppWebViewUrl() || !hasExternalStoragePermission()) {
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
        Uri parsed = Uri.parse(url);
        String host = parsed.getHost();
        if (APP_ASSET_HOST.equalsIgnoreCase(host) || LOCAL_BOOK_HOST.equalsIgnoreCase(host)) {
            return false;
        }
        if (url.startsWith("mailto:")
            || url.startsWith("tel:")
            || url.startsWith("whatsapp:")
            || url.startsWith("paypal:")
            || url.startsWith("https://")
            || url.startsWith("http://")) {
            openInExternalApp(url);
            return true;
        }
        return true;
    }

    private void openInExternalApp(String url) {
        if (url == null || url.isEmpty()) return;
        if (!(url.startsWith("https://")
            || url.startsWith("http://")
            || url.startsWith("mailto:")
            || url.startsWith("tel:")
            || url.startsWith("whatsapp:")
            || url.startsWith("paypal:"))) {
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(intent);
        } catch (Exception ignored) {
        }
    }
}
"""
with open(os.path.join(ANDROID_DIR, "app/src/main/java/com/nekolover/read/MainActivity.java"), "w", encoding="utf-8") as f:
    f.write(main_activity_content)

# 3. Layout activity_main.xml
layout_content = """<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/root_container"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121019">
    <WebView
        android:id="@+id/webview"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />
</FrameLayout>
"""
with open(os.path.join(ANDROID_DIR, "app/src/main/res/layout/activity_main.xml"), "w", encoding="utf-8") as f:
    f.write(layout_content)

# 4. Values (strings.xml, styles.xml)
strings_content = """<resources>
    <string name="app_name">NekoLover Read</string>
</resources>
"""
with open(os.path.join(ANDROID_DIR, "app/src/main/res/values/strings.xml"), "w", encoding="utf-8") as f:
    f.write(strings_content)

styles_content = """<resources>
    <style name="AppTheme" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">#121019</item>
        <item name="android:statusBarColor">#121019</item>
        <item name="android:navigationBarColor">#121019</item>
    </style>
</resources>
"""
with open(os.path.join(ANDROID_DIR, "app/src/main/res/values/styles.xml"), "w", encoding="utf-8") as f:
    f.write(styles_content)

# 5. App build.gradle
app_gradle = """plugins {
    id 'com.android.application'
}

android {
    namespace 'com.nekolover.read'
    compileSdk 35

    defaultConfig {
        applicationId "com.nekolover.read"
        minSdk 23
        targetSdk 35
        versionCode 2
        versionName "1.1.0"
    }

    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
}
"""
with open(os.path.join(ANDROID_DIR, "app/build.gradle"), "w", encoding="utf-8") as f:
    f.write(app_gradle)

proguard_rules = """# Keep WebView JavascriptInterface bridge methods exposed to NekoLover Read JS
-keepclassmembers class com.nekolover.read.MainActivity$NekoAndroidStorageInterface {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
"""
with open(os.path.join(ANDROID_DIR, "app/proguard-rules.pro"), "w", encoding="utf-8") as f:
    f.write(proguard_rules)

# 6. Root build.gradle & settings.gradle
root_gradle = """plugins {
    id 'com.android.application' version '8.2.2' apply false
}
"""
with open(os.path.join(ANDROID_DIR, "build.gradle"), "w", encoding="utf-8") as f:
    f.write(root_gradle)

settings_gradle = """pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "NekoLoverRead"
include ':app'
"""
with open(os.path.join(ANDROID_DIR, "settings.gradle"), "w", encoding="utf-8") as f:
    f.write(settings_gradle)

# 7. gradle-wrapper.properties
wrapper_content = """distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.5-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
"""
with open(os.path.join(ANDROID_DIR, "gradle/wrapper/gradle-wrapper.properties"), "w", encoding="utf-8") as f:
    f.write(wrapper_content)

# 8. Copy icons to mipmap
icon_src = os.path.join(ROOT_DIR, "public/nekolover-192x192.png")
if not os.path.exists(icon_src):
    icon_src = os.path.join(ROOT_DIR, "public/pwa-192x192.png")
if os.path.exists(icon_src):
    for m in ["mipmap-hdpi", "mipmap-xhdpi", "mipmap-xxhdpi", "mipmap-xxxhdpi"]:
        shutil.copy(icon_src, os.path.join(ANDROID_DIR, f"app/src/main/res/{m}/ic_launcher.png"))

# 9. Copy dist web assets into assets/dist (exclude the Android ZIP archive itself)
dist_src = os.path.join(ROOT_DIR, "dist")
if os.path.exists(dist_src):
    shutil.copytree(
        dist_src,
        os.path.join(ANDROID_DIR, "app/src/main/assets/dist"),
        dirs_exist_ok=True,
        ignore=shutil.ignore_patterns("NekoLoverRead-Android-Package.zip"),
    )

# 10. INSTRUCCIONES_COMPILACION_APK.txt
readme_content = """NEKOLOVER READ — PAQUETE ANDROID / APK PARA UPTODOWN (v1.1.0 · API 35)
==========================================================================

Este ZIP contiene el proyecto Android nativo completo con Gradle, el puente
nativo NekoAndroidStorage (escáner automático de PDF/EPUB/TXT en el teléfono),
seguridad HTTPS estricta (usesCleartextTraffic="false") y la última compilación
web 100% OFFLINE integrada dentro de app/src/main/assets/dist.

1. GENERAR APK FIRMADO DE PRODUCCIÓN (OBLIGATORIO PARA PUBLICAR EN UPTODOWN)
--------------------------------------------------------------------------
Para subir tu app a Uptodown debes compilar un APK en modo "release" firmado con
tu propia llave (.jks). No subas app-debug.apk a Uptodown.

1. Descomprime este archivo ZIP en tu computadora.
2. Abre Android Studio y haz clic en "Open" sobre la carpeta descomprimida.
3. Espera a que Gradle termine de sincronizar.
4. En el menú superior ve a:
   Build > Generate Signed Bundle / APK...
5. Selecciona "APK" (NO "Android App Bundle") y pulsa Next.
6. Haz clic en "Create new..." para crear tu llave (.jks), completa tu contraseña
   y guarda ese archivo .jks en un lugar seguro (NUNCA lo pierdas; lo necesitarás
   para todas tus actualizaciones futuras en Uptodown).
7. En "Build Variants", selecciona "release" y pulsa Create/Finish.
8. Tu archivo listo para subir a Uptodown estará en:
   app/release/app-release.apk (o app/build/outputs/apk/release/app-release.apk).

2. PROBAR RÁPIDO EN TU TELÉFONO (MODO DEBUG)
--------------------------------------------------------------------------
- En Android Studio: Build > Build Bundle(s) / APK(s) > Build APK(s)
- O por terminal:
  Windows: gradlew.bat assembleDebug
  Mac/Linux: ./gradlew assembleDebug
- El APK de prueba se genera en: app/build/outputs/apk/debug/app-debug.apk

3. CONFIGURACIÓN CLAVE INCLUIDA EN ESTA VERSIÓN
--------------------------------------------------------------------------
- Package ID: com.nekolover.read
- Versión: 1.1.0 (versionCode 2)
- SDK: minSdk 23 (Android 6.0) / compileSdk 35 / targetSdk 35
- Rotación libre habilitada para teléfonos, foldables y tablets
- Escáner local de libros (READ_EXTERNAL_STORAGE <= API 32 / MANAGE_EXTERNAL_STORAGE)
"""
with open(os.path.join(ANDROID_DIR, "INSTRUCCIONES_COMPILACION_APK.txt"), "w", encoding="utf-8") as f:
    f.write(readme_content)

# 11. Create ZIP Archive
print(f"Creating zip file at {ZIP_DEST}...")
with zipfile.ZipFile(ZIP_DEST, "w", zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(ANDROID_DIR):
        for file in files:
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, ANDROID_DIR)
            zipf.write(full_path, os.path.join("NekoLoverRead-Android", rel_path))

size_mb = os.path.getsize(ZIP_DEST) / (1024 * 1024)
print(f"ZIP package successfully created! Size: {size_mb:.2f} MB")
