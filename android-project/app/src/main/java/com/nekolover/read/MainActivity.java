package com.nekolover.read;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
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
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends AppCompatActivity {
    private static final String APP_ASSET_HOST = "neko-app.local";
    private static final String LOCAL_BOOK_HOST = "neko-local.book";
    private static final int MAX_SCAN_DEPTH = 10;
    private static final int MAX_SCAN_BOOKS = 2000;
    private static final long MAX_INCOMING_BOOK_BYTES = 100L * 1024L * 1024L;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    // Native offline Text-to-Speech engine
    private TextToSpeech textToSpeech;
    private volatile boolean ttsReady = false;
    private volatile boolean ttsSpeaking = false;
    private volatile String activeTtsVoiceName = "";

    // Native reading hardware controls
    private volatile boolean volumePageTurnEnabled = false;

    // Pending incoming file ("Abrir con NekoLover Read") & shortcut actions
    private volatile String pendingOpenedBookJson = null;
    private volatile String pendingShortcutAction = null;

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

        cleanupStaleIncomingBooks();
        initNativeTextToSpeech();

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

        handleIncomingIntent(getIntent());

        // Load offline bundled application over virtual HTTPS origin so root /assets/ & ES modules resolve cleanly
        webView.loadUrl("https://" + APP_ASSET_HOST + "/index.html");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIncomingIntent(intent);
    }

    @Override
    protected void onDestroy() {
        try {
            if (textToSpeech != null) {
                textToSpeech.stop();
                textToSpeech.shutdown();
                textToSpeech = null;
            }
        } catch (Exception ignored) {
        }
        ttsReady = false;
        ttsSpeaking = false;
        super.onDestroy();
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (volumePageTurnEnabled && webView != null) {
            if (keyCode == KeyEvent.KEYCODE_VOLUME_UP) {
                dispatchJsEvent("neko-android-volume-nav", "{\"direction\":\"prev\"}");
                return true;
            }
            if (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN) {
                dispatchJsEvent("neko-android-volume-nav", "{\"direction\":\"next\"}");
                return true;
            }
        }
        return super.onKeyDown(keyCode, event);
    }

    private void dispatchJsEvent(String eventName, String detailJson) {
        if (webView == null) return;
        final String safeDetail = (detailJson != null && !detailJson.isEmpty()) ? detailJson : "{}";
        final String script = "window.dispatchEvent(new CustomEvent(" + JSONObject.quote(eventName)
            + ", { detail: " + safeDetail + " }));";
        webView.post(() -> {
            if (webView != null) {
                webView.evaluateJavascript(script, null);
            }
        });
    }

    private void initNativeTextToSpeech() {
        try {
            textToSpeech = new TextToSpeech(this, status -> {
                if (status == TextToSpeech.SUCCESS && textToSpeech != null) {
                    Locale esLocale = new Locale("es", "ES");
                    int langResult = textToSpeech.isLanguageAvailable(esLocale);
                    if (langResult == TextToSpeech.LANG_AVAILABLE
                        || langResult == TextToSpeech.LANG_COUNTRY_AVAILABLE
                        || langResult == TextToSpeech.LANG_COUNTRY_VAR_AVAILABLE) {
                        textToSpeech.setLanguage(esLocale);
                    } else {
                        textToSpeech.setLanguage(Locale.getDefault());
                    }
                    textToSpeech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override
                        public void onStart(String utteranceId) {
                            ttsSpeaking = true;
                            String qId = JSONObject.quote(utteranceId != null ? utteranceId : "");
                            dispatchJsEvent("neko-android-tts-state", "{\"speaking\":true,\"utteranceId\":" + qId + "}");
                        }

                        @Override
                        public void onDone(String utteranceId) {
                            String safeId = utteranceId != null ? utteranceId : "";
                            if ("neko_preview_voice".equals(safeId)) {
                                ttsSpeaking = false;
                                dispatchJsEvent(
                                    "neko-android-tts-state",
                                    "{\"speaking\":false,\"completed\":true,\"utteranceId\":" + JSONObject.quote(safeId) + "}"
                                );
                            } else if ("neko_tts_final".equals(safeId) || safeId.startsWith("neko_seg_")) {
                                ttsSpeaking = false;
                                dispatchJsEvent(
                                    "neko-android-tts-state",
                                    "{\"speaking\":false,\"completed\":true,\"utteranceId\":" + JSONObject.quote(safeId) + "}"
                                );
                            }
                        }

                        @Override
                        @SuppressWarnings("deprecation")
                        public void onError(String utteranceId) {
                            ttsSpeaking = false;
                            String qId = JSONObject.quote(utteranceId != null ? utteranceId : "");
                            dispatchJsEvent("neko-android-tts-state", "{\"speaking\":false,\"error\":true,\"utteranceId\":" + qId + "}");
                        }

                        @Override
                        public void onError(String utteranceId, int errorCode) {
                            ttsSpeaking = false;
                            String qId = JSONObject.quote(utteranceId != null ? utteranceId : "");
                            dispatchJsEvent("neko-android-tts-state", "{\"speaking\":false,\"error\":true,\"utteranceId\":" + qId + "}");
                        }
                    });
                    ttsReady = true;
                    dispatchJsEvent("neko-android-tts-ready", "{\"ready\":true}");
                } else {
                    ttsReady = false;
                }
            });
        } catch (Exception ignored) {
            ttsReady = false;
        }
    }

    private void cleanupStaleIncomingBooks() {
        new Thread(() -> {
            try {
                File dir = new File(getCacheDir(), "incoming_books");
                if (!dir.exists() || !dir.isDirectory()) return;
                File[] files = dir.listFiles();
                if (files == null) return;
                long cutoff = System.currentTimeMillis() - (2L * 60L * 60L * 1000L);
                for (File f : files) {
                    if (f.isFile() && f.lastModified() < cutoff) {
                        //noinspection ResultOfMethodCallIgnored
                        f.delete();
                    }
                }
            } catch (Exception ignored) {
            }
        }).start();
    }

    @SuppressWarnings("deprecation")
    private void handleIncomingIntent(Intent intent) {
        if (intent == null) return;

        String actionExtra = intent.getStringExtra("neko_action");
        if (actionExtra != null && !actionExtra.trim().isEmpty()) {
            String normalized = actionExtra.trim();
            pendingShortcutAction = normalized;
            try {
                JSONObject detail = new JSONObject();
                detail.put("action", normalized);
                dispatchJsEvent("neko-android-action", detail.toString());
            } catch (Exception ignored) {
            }
        }

        String action = intent.getAction();
        Uri targetUri = null;
        if (Intent.ACTION_VIEW.equals(action)) {
            targetUri = intent.getData();
        } else if (Intent.ACTION_SEND.equals(action)) {
            Object extraStream = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (extraStream instanceof Uri) {
                targetUri = (Uri) extraStream;
            }
        }

        if (targetUri == null) return;
        final Uri incomingUri = targetUri;
        final String resolvedMime = intent.getType();

        new Thread(() -> {
            String jsonPayload = cacheIncomingBookUri(incomingUri, resolvedMime);
            if (jsonPayload != null) {
                pendingOpenedBookJson = jsonPayload;
                dispatchJsEvent("neko-android-open-book", jsonPayload);
            }
        }).start();
    }

    private String resolveDisplayName(Uri uri) {
        String name = null;
        if ("content".equalsIgnoreCase(uri.getScheme())) {
            try (Cursor cursor = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (idx >= 0) {
                        name = cursor.getString(idx);
                    }
                }
            } catch (Exception ignored) {
            }
        }
        if (name == null || name.trim().isEmpty()) {
            String lastSeg = uri.getLastPathSegment();
            if (lastSeg != null) {
                int slash = lastSeg.lastIndexOf('/');
                name = slash >= 0 ? lastSeg.substring(slash + 1) : lastSeg;
            }
        }
        if (name == null || name.trim().isEmpty()) {
            name = "Libro.epub";
        }
        return name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim();
    }

    private String cacheIncomingBookUri(Uri uri, String fallbackMime) {
        String rawName = resolveDisplayName(uri);
        String mime = getContentResolver().getType(uri);
        if (mime == null || mime.isEmpty()) mime = fallbackMime;
        if (mime == null) mime = "";
        String lowerName = rawName.toLowerCase(Locale.ROOT);

        if (!isSupportedBookExtension(lowerName)) {
            if ("application/pdf".equalsIgnoreCase(mime)) {
                rawName = rawName + ".pdf";
            } else if ("application/epub+zip".equalsIgnoreCase(mime)) {
                rawName = rawName + ".epub";
            } else if ("text/markdown".equalsIgnoreCase(mime)) {
                rawName = rawName + ".md";
            } else if ("text/plain".equalsIgnoreCase(mime)) {
                rawName = rawName + ".txt";
            } else {
                return null;
            }
            lowerName = rawName.toLowerCase(Locale.ROOT);
        }

        File incomingDir = new File(getCacheDir(), "incoming_books");
        if (!incomingDir.exists() && !incomingDir.mkdirs()) {
            return null;
        }

        String ext = ".epub";
        if (lowerName.endsWith(".pdf")) ext = ".pdf";
        else if (lowerName.endsWith(".txt")) ext = ".txt";
        else if (lowerName.endsWith(".md")) ext = ".md";

        String cacheFileName = UUID.randomUUID().toString() + ext;
        File outFile = new File(incomingDir, cacheFileName);

        long totalBytes = 0;
        try (InputStream in = getContentResolver().openInputStream(uri);
             FileOutputStream out = new FileOutputStream(outFile)) {
            if (in == null) return null;
            byte[] buf = new byte[16384];
            int read;
            while ((read = in.read(buf)) != -1) {
                totalBytes += read;
                if (totalBytes > MAX_INCOMING_BOOK_BYTES) {
                    out.close();
                    //noinspection ResultOfMethodCallIgnored
                    outFile.delete();
                    return null;
                }
                out.write(buf, 0, read);
            }
            out.flush();
        } catch (Exception e) {
            //noinspection ResultOfMethodCallIgnored
            outFile.delete();
            return null;
        }

        if (totalBytes <= 0) {
            //noinspection ResultOfMethodCallIgnored
            outFile.delete();
            return null;
        }

        try {
            JSONObject obj = new JSONObject();
            obj.put("file", cacheFileName);
            obj.put("name", rawName);
            obj.put("mime", getMimeTypeForName(lowerName));
            obj.put("size", totalBytes);
            return obj.toString();
        } catch (Exception e) {
            return null;
        }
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
                "text/plain", "utf-8", 403, "Forbidden", corsHeaders, new ByteArrayInputStream(new byte[0])
            );
        }

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return new WebResourceResponse(
                "text/plain", "utf-8", 204, "No Content", corsHeaders, new ByteArrayInputStream(new byte[0])
            );
        }

        String uriPath = uri.getPath();
        if ("/incoming".equals(uriPath)) {
            String safeFile = uri.getQueryParameter("file");
            if (safeFile == null || safeFile.isEmpty() || safeFile.contains("/") || safeFile.contains("\\") || safeFile.contains("..")) {
                return new WebResourceResponse(
                    "text/plain", "utf-8", 400, "Bad Request", corsHeaders, new ByteArrayInputStream(new byte[0])
                );
            }
            try {
                File incomingDir = new File(getCacheDir(), "incoming_books");
                String incomingCanonical = incomingDir.getCanonicalPath();
                File targetFile = new File(incomingDir, safeFile);
                String targetCanonical = targetFile.getCanonicalPath();
                if (!targetCanonical.startsWith(incomingCanonical + File.separator)) {
                    return new WebResourceResponse(
                        "text/plain", "utf-8", 403, "Forbidden", corsHeaders, new ByteArrayInputStream(new byte[0])
                    );
                }
                String lowerName = targetFile.getName().toLowerCase(Locale.ROOT);
                if (!isSupportedBookExtension(lowerName) || !targetFile.isFile() || !targetFile.canRead()) {
                    return new WebResourceResponse(
                        "text/plain", "utf-8", 404, "Not Found", corsHeaders, new ByteArrayInputStream(new byte[0])
                    );
                }
                corsHeaders.put("Content-Length", String.valueOf(targetFile.length()));
                FileInputStream fis = new FileInputStream(targetFile);
                return new WebResourceResponse(getMimeTypeForName(lowerName), null, 200, "OK", corsHeaders, fis);
            } catch (IOException e) {
                return new WebResourceResponse(
                    "text/plain", "utf-8", 500, "Server Error", corsHeaders, new ByteArrayInputStream(new byte[0])
                );
            }
        }

        if (!hasExternalStoragePermission()) {
            return new WebResourceResponse(
                "text/plain", "utf-8", 403, "Forbidden", corsHeaders, new ByteArrayInputStream(new byte[0])
            );
        }

        String requestedPath = uri.getQueryParameter("path");
        if (requestedPath == null || requestedPath.isEmpty()) {
            return new WebResourceResponse(
                "text/plain", "utf-8", 400, "Bad Request", corsHeaders, new ByteArrayInputStream(new byte[0])
            );
        }

        try {
            File storageRoot = Environment.getExternalStorageDirectory();
            String rootCanonical = storageRoot.getCanonicalPath();
            File targetFile = new File(requestedPath);
            String targetCanonical = targetFile.getCanonicalPath();

            if (!targetCanonical.startsWith(rootCanonical + File.separator)) {
                return new WebResourceResponse(
                    "text/plain", "utf-8", 403, "Forbidden", corsHeaders, new ByteArrayInputStream(new byte[0])
                );
            }

            String lowerName = targetFile.getName().toLowerCase(Locale.ROOT);
            if (!isSupportedBookExtension(lowerName) || !targetFile.isFile() || !targetFile.canRead()) {
                return new WebResourceResponse(
                    "text/plain", "utf-8", 404, "Not Found", corsHeaders, new ByteArrayInputStream(new byte[0])
                );
            }

            corsHeaders.put("Content-Length", String.valueOf(targetFile.length()));
            FileInputStream fis = new FileInputStream(targetFile);
            return new WebResourceResponse(getMimeTypeForName(lowerName), null, 200, "OK", corsHeaders, fis);
        } catch (IOException e) {
            return new WebResourceResponse(
                "text/plain", "utf-8", 500, "Server Error", corsHeaders, new ByteArrayInputStream(new byte[0])
            );
        }
    }

    private List<String> chunkSpeechText(String rawText) {
        List<String> chunks = new ArrayList<>();
        if (rawText == null) return chunks;
        String clean = rawText.replaceAll("\\s+", " ").trim();
        if (clean.isEmpty()) return chunks;
        int maxLen = 1400;
        int pos = 0;
        while (pos < clean.length()) {
            int end = Math.min(clean.length(), pos + maxLen);
            if (end < clean.length()) {
                int split = Math.max(clean.lastIndexOf(". ", end), Math.max(clean.lastIndexOf("! ", end), clean.lastIndexOf("? ", end)));
                if (split > pos + 200) {
                    end = split + 1;
                } else {
                    int space = clean.lastIndexOf(' ', end);
                    if (space > pos + 200) end = space;
                }
            }
            String piece = clean.substring(pos, end).trim();
            if (!piece.isEmpty()) chunks.add(piece);
            pos = end;
        }
        return chunks;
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
        public String consumePendingOpenedBook() {
            if (!isTrustedAppWebViewUrl()) return "";
            String payload = pendingOpenedBookJson;
            pendingOpenedBookJson = null;
            return payload != null ? payload : "";
        }

        @JavascriptInterface
        public String consumePendingShortcutAction() {
            if (!isTrustedAppWebViewUrl()) return "";
            String act = pendingShortcutAction;
            pendingShortcutAction = null;
            return act != null ? act : "";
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

        // Native offline Android TextToSpeech voice reading
        @JavascriptInterface
        public boolean isTtsAvailable() {
            if (!isTrustedAppWebViewUrl()) return false;
            return ttsReady && textToSpeech != null;
        }

        @JavascriptInterface
        public boolean isSpeaking() {
            if (!isTrustedAppWebViewUrl()) return false;
            return ttsSpeaking;
        }

        @JavascriptInterface
        public String getTtsVoices() {
            if (!isTrustedAppWebViewUrl() || !ttsReady || textToSpeech == null) return "[]";
            JSONArray list = new JSONArray();
            try {
                Set<Voice> voices = textToSpeech.getVoices();
                if (voices != null) {
                    for (Voice v : voices) {
                        if (v == null) continue;
                        Set<String> features = v.getFeatures();
                        if (features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                            continue;
                        }
                        Locale loc = v.getLocale();
                        String lang = loc != null ? loc.toLanguageTag() : "";
                        String disp = loc != null ? loc.getDisplayName(new Locale("es", "ES")) : "";
                        String rawName = v.getName() != null ? v.getName() : "";
                        String shortId = rawName.contains("#") ? rawName.substring(rawName.indexOf('#') + 1) : rawName;
                        String label = (disp != null && !disp.isEmpty())
                            ? (disp + (shortId.isEmpty() ? "" : " · " + shortId))
                            : rawName;
                        JSONObject item = new JSONObject();
                        item.put("id", rawName);
                        item.put("name", label);
                        item.put("lang", lang);
                        item.put("localService", !v.isNetworkConnectionRequired());
                        list.put(item);
                    }
                }
            } catch (Exception ignored) {
            }
            return list.toString();
        }

        private void applyTtsVoice(String voiceName) {
            if (textToSpeech == null) return;
            String requested = voiceName != null ? voiceName.trim() : "";
            if (requested.equals(activeTtsVoiceName)) return;
            try {
                if (requested.isEmpty()) {
                    Locale esLocale = new Locale("es", "ES");
                    int langResult = textToSpeech.isLanguageAvailable(esLocale);
                    if (langResult == TextToSpeech.LANG_AVAILABLE
                        || langResult == TextToSpeech.LANG_COUNTRY_AVAILABLE
                        || langResult == TextToSpeech.LANG_COUNTRY_VAR_AVAILABLE) {
                        textToSpeech.setLanguage(esLocale);
                    } else {
                        textToSpeech.setLanguage(Locale.getDefault());
                    }
                    activeTtsVoiceName = "";
                    return;
                }
                Set<Voice> voices = textToSpeech.getVoices();
                if (voices != null) {
                    for (Voice v : voices) {
                        if (v != null && requested.equals(v.getName())) {
                            textToSpeech.setVoice(v);
                            activeTtsVoiceName = requested;
                            return;
                        }
                    }
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public boolean speakSegment(String text, float rate, String voiceName, String utteranceId) {
            if (!isTrustedAppWebViewUrl() || !ttsReady || textToSpeech == null) return false;
            String clean = text != null ? text.replaceAll("\\s+", " ").trim() : "";
            if (clean.isEmpty()) return false;

            float safeRate = Math.max(0.5f, Math.min(2.0f, Float.isFinite(rate) ? rate : 1.0f));
            String safeUttId = (utteranceId != null && !utteranceId.trim().isEmpty())
                ? utteranceId.trim()
                : "neko_seg_default";
            try {
                applyTtsVoice(voiceName);
                textToSpeech.setSpeechRate(safeRate);
                int res = textToSpeech.speak(clean, TextToSpeech.QUEUE_FLUSH, null, safeUttId);
                if (res == TextToSpeech.SUCCESS) {
                    ttsSpeaking = true;
                    return true;
                }
                ttsSpeaking = false;
                return false;
            } catch (Exception e) {
                ttsSpeaking = false;
                return false;
            }
        }

        @JavascriptInterface
        public boolean speakText(String text, float rate) {
            if (!isTrustedAppWebViewUrl() || !ttsReady || textToSpeech == null) return false;
            List<String> chunks = chunkSpeechText(text);
            if (chunks.isEmpty()) return false;

            float safeRate = Math.max(0.5f, Math.min(2.0f, Float.isFinite(rate) ? rate : 1.0f));
            try {
                textToSpeech.setSpeechRate(safeRate);
                for (int i = 0; i < chunks.size(); i++) {
                    int mode = (i == 0) ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD;
                    String uttId = (i == chunks.size() - 1) ? "neko_tts_final" : ("neko_tts_part_" + i);
                    textToSpeech.speak(chunks.get(i), mode, null, uttId);
                }
                ttsSpeaking = true;
                return true;
            } catch (Exception e) {
                ttsSpeaking = false;
                return false;
            }
        }

        @JavascriptInterface
        public void stopSpeaking() {
            if (!isTrustedAppWebViewUrl()) return;
            ttsSpeaking = false;
            try {
                if (textToSpeech != null) {
                    textToSpeech.stop();
                }
                dispatchJsEvent("neko-android-tts-state", "{\"speaking\":false}");
            } catch (Exception ignored) {
            }
        }

        // Native screen keep-awake while reading
        @JavascriptInterface
        public void setKeepScreenOn(boolean enabled) {
            if (!isTrustedAppWebViewUrl()) return;
            runOnUiThread(() -> {
                if (enabled) {
                    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        // Native hardware volume buttons turn book pages while inside reader
        @JavascriptInterface
        public void setVolumePageTurnEnabled(boolean enabled) {
            if (!isTrustedAppWebViewUrl()) return;
            volumePageTurnEnabled = enabled;
        }

        // Native screen brightness control (-1.0f = system auto, 0.05..1.0 = custom)
        @JavascriptInterface
        public void setScreenBrightness(float brightness) {
            if (!isTrustedAppWebViewUrl()) return;
            final float clamped = brightness < 0f ? -1.0f : Math.max(0.05f, Math.min(1.0f, brightness));
            runOnUiThread(() -> {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.screenBrightness = clamped;
                getWindow().setAttributes(lp);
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
