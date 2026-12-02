# Keep WebView JavascriptInterface bridge methods exposed to NekoLover Read JS
-keepclassmembers class com.nekolover.read.MainActivity$NekoAndroidStorageInterface {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
