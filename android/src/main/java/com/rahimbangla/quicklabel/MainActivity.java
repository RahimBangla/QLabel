package com.rahimbangla.quicklabel;

import android.app.Activity;
import android.content.ContentValues;
import android.Manifest;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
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
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import org.json.JSONObject;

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
    private PermissionRequest camAsk; // the page's camera request, waiting for Android's permission answer

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // Debug builds only: lets chrome://inspect drive the page for testing. Release builds stay closed.
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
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
        s.setMediaPlaybackRequiresUserGesture(false); // the camera preview starts after the permission prompt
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
            // Camera scanning: grant the page video only, after Android's own camera permission.
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    String[] res = r.getResources();
                    if (res.length != 1 || !PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res[0])) { r.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { r.grant(res); return; }
                    if (camAsk != null) camAsk.deny();
                    camAsk = r;
                    requestPermissions(new String[] { Manifest.permission.CAMERA }, 2);
                });
            }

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

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        if (req != 2 || camAsk == null) return;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) camAsk.grant(camAsk.getResources());
        else camAsk.deny();
        camAsk = null;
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

        /** A product API request from the page (docs/api.html). Runs off the UI thread and answers through
            window.__qlHttpDone, so the API needs no CORS setup. */
        @JavascriptInterface
        public void http(String id, String reqJson) {
            new Thread(() -> {
                JSONObject out = new JSONObject();
                try {
                    JSONObject r = new JSONObject(reqJson);
                    URL u = new URL(r.getString("url"));
                    if (!"https".equals(u.getProtocol()) && !"http".equals(u.getProtocol())) throw new IOException("only http and https addresses work");
                    HttpURLConnection c = (HttpURLConnection) u.openConnection();
                    c.setConnectTimeout(15000);
                    c.setReadTimeout(30000);
                    boolean post = "POST".equals(r.optString("method"));
                    c.setRequestMethod(post ? "POST" : "GET");
                    JSONObject h = r.optJSONObject("headers");
                    if (h != null) for (Iterator<String> it = h.keys(); it.hasNext(); ) { String k = it.next(); c.setRequestProperty(k, h.optString(k)); }
                    String body = r.optString("body", "");
                    if (post && !body.isEmpty()) {
                        c.setDoOutput(true);
                        try (OutputStream o = c.getOutputStream()) { o.write(body.getBytes(StandardCharsets.UTF_8)); }
                    }
                    int code = c.getResponseCode();
                    ByteArrayOutputStream buf = new ByteArrayOutputStream();
                    InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                    if (in != null) try (InputStream s = in) { byte[] b = new byte[8192]; for (int n; (n = s.read(b)) > 0; ) buf.write(b, 0, n); }
                    out.put("status", code).put("text", buf.toString("UTF-8"));
                } catch (Exception e) {
                    try { out.put("error", e.getMessage() != null ? e.getMessage() : e.toString()); } catch (Exception ignored) { /* JSONObject never refuses a string */ }
                }
                String js = "window.__qlHttpDone(" + JSONObject.quote(id) + "," + out + ")";
                runOnUiThread(() -> web.evaluateJavascript(js, null));
            }).start();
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
