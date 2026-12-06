# Keep WebView JavascriptInterface bridge methods exposed to NekoLover Read JS
-keepclassmembers class com.nekolover.read.MainActivity$NekoAndroidStorageInterface {
    @android.webkit.JavascriptInterface <methods>;
}
-keepclassmembers class * extends android.speech.tts.UtteranceProgressListener {
    <methods>;
}
-keepattributes JavascriptInterface
