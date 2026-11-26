package com.quicklabel.app;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.OutputStream;

/** Quick Label for Android: the same page as the web and desktop apps, with printing through
    Android's print service, file import, and saving exports and backups to Downloads.
    Developed by Abdur Rahim, rahimbangla.com */
public class MainActivity extends Activity {
    // Reserved for apps by Android, never a real site. An https origin keeps the page's IndexedDB working.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String GLUE =
        "window.print = function () { QLAndroid.print(); };" +
        "var w = document.getElementById('webPrinting'); if (w) w.hidden = true;" +
        // WebView cannot save blob: links, so hand the file to Java.
        "document.addEventListener('click', function (e) {" +
        "  var a = e.target.closest && e.target.closest('a[download]');" +
        "  if (!a || a.href.indexOf('blob:') !== 0) return;" +
        "  e.preventDefault();" +
        "  fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) {" +
        "    var f = new FileReader();" +
        "    f.onload = function () { QLAndroid.save(a.download, b.type.split(';')[0], f.result.split(',')[1]); };" +
        "    f.readAsDataURL(b);" +
        "  });" +
        "}, true);";

    private WebView web;
    private ValueCallback<Uri[]> pick;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        // Android 15+ draws apps under the status and navigation bars; keep the page (and keyboard) clear of them.
        if (Build.VERSION.SDK_INT >= 35) findViewById(android.R.id.content).setOnApplyWindowInsetsListener((v, in) -> {
            Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            v.setBackgroundColor(0xFF111315); // the page header's colour, so the light status bar icons show
            return WindowInsets.CONSUMED;
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Bridge(), "QLAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOST.equals(r.getUrl().getHost())) return null;
                if (!"/index.html".equals(r.getUrl().getPath())) return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null);
                try {
                    return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                } catch (Exception e) {
                    return null;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* no app opens this link */ }
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) { v.evaluateJavascript(GLUE, null); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try {
                    startActivityForResult(p.createIntent(), 1);
                    return true;
                } catch (Exception e) {
                    pick = null;
                    return false;
                }
            }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == 1 && pick != null) {
            pick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            pick = null;
        } else super.onActivityResult(req, res, data);
    }

    private void toast(String m) { runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show()); }

    class Bridge {
        /** Opens Android's print screen for the labels the page laid out; afterprint tells the page to clear them. */
        @JavascriptInterface
        public void print() {
            runOnUiThread(() -> {
                PrintDocumentAdapter a = web.createPrintDocumentAdapter("Quick Label");
                ((PrintManager) getSystemService(PRINT_SERVICE)).print("Quick Label", new PrintDocumentAdapter() {
                    @Override public void onStart() { a.onStart(); }
                    @Override public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle x) { a.onLayout(o, n, c, cb, x); }
                    @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback cb) { a.onWrite(p, d, c, cb); }
                    @Override public void onFinish() { a.onFinish(); web.evaluateJavascript("dispatchEvent(new Event('afterprint'))", null); }
                }, null);
            });
        }

        @JavascriptInterface
        public void save(String name, String type, String base64) {
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            cv.put(MediaStore.MediaColumns.MIME_TYPE, type == null || type.isEmpty() ? "application/octet-stream" : type);
            try {
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                try (OutputStream o = getContentResolver().openOutputStream(uri)) { o.write(Base64.decode(base64, Base64.DEFAULT)); }
                toast("Saved " + name + " to Downloads");
            } catch (Exception e) {
                toast("Could not save " + name);
            }
        }
    }
}
