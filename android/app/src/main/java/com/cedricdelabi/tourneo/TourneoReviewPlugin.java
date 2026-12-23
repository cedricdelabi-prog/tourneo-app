package com.cedricdelabi.tourneo;

import android.app.Activity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

/** Invokes Google's own review card. Never receives or stores the user's rating. */
@CapacitorPlugin(name = "TourneoReview")
public class TourneoReviewPlugin extends Plugin {
    // All reads and writes take place on the main thread.
    private boolean inFlight;

    @PluginMethod
    public void requestReview(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            finish(call, false);
            return;
        }
        activity.runOnUiThread(() -> {
            if (inFlight || !isForeground(activity)
                    || !"com.cedricdelabi.tourneo".equals(activity.getPackageName())) {
                finish(call, false);
                return;
            }
            inFlight = true;
            try {
                ReviewManager manager = ReviewManagerFactory.create(activity);
                manager.requestReviewFlow().addOnCompleteListener(request -> {
                    if (!request.isSuccessful() || !isForeground(activity)) {
                        end(call, false);
                        return;
                    }
                    try {
                        manager.launchReviewFlow(activity, request.getResult())
                            .addOnCompleteListener(flow -> end(call, true));
                    } catch (RuntimeException unavailable) {
                        end(call, false);
                    }
                });
            } catch (RuntimeException unavailable) {
                end(call, false);
            }
        });
    }

    private boolean isForeground(Activity activity) {
        return !activity.isFinishing() && !activity.isDestroyed() && activity.hasWindowFocus();
    }

    private void end(PluginCall call, boolean attempted) {
        inFlight = false;
        finish(call, attempted);
    }

    private void finish(PluginCall call, boolean attempted) {
        JSObject result = new JSObject();
        // An attempt does not indicate that a prompt was shown or a review submitted.
        result.put("attempted", attempted);
        call.resolve(result);
    }
}
