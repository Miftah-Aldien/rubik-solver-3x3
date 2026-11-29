package id.cubecipher.final3x3;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.graphics.Color;
import android.view.View;
public class MainActivity extends Activity {
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  getWindow().setStatusBarColor(Color.rgb(14,18,26));
  getWindow().setNavigationBarColor(Color.rgb(14,18,26));
  WebView w=new WebView(this); w.setBackgroundColor(Color.rgb(14,18,26));
  WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(false);
  s.setAllowFileAccess(true); s.setAllowContentAccess(false); s.setMediaPlaybackRequiresUserGesture(true);
  w.setWebViewClient(new WebViewClient()); w.setOverScrollMode(View.OVER_SCROLL_NEVER);
  setContentView(w); w.loadUrl("file:///android_asset/index.html");
 }
 @Override public void onBackPressed(){ super.onBackPressed(); }
}
