package com.cedricdelabi.tourneo;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

@CapacitorPlugin(name = "TourneoReview")
public class TourneoReviewPlugin extends Plugin {
    private boolean running = false;

    @PluginMethod
    public void requestReview(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            // Never solicit reviews for the V2 test package on the public store.
            if (running || getActivity().isFinishing() || getActivity().isDestroyed()
                    || !"com.cedricdelabi.tourneo".equals(getContext().getPackageName())) {
                finish(call, false);
                return;
            }
            running = true;
            try {
                ReviewManager manager = ReviewManagerFactory.create(getContext());
                manager.requestReviewFlow().addOnCompleteListener(request -> {
                    if (!request.isSuccessful() || getActivity().isFinishing() || getActivity().isDestroyed()) {
                        running = false;
                        finish(call, false);
                        return;
                    }
                    manager.launchReviewFlow(getActivity(), request.getResult()).addOnCompleteListener(flow -> {
                        running = false;
                        // Google never tells us whether a dialog was displayed or a review submitted.
                        finish(call, true);
                    });
                });
            } catch (RuntimeException error) {
                running = false;
                finish(call, false);
            }
        });
    }

    private void finish(PluginCall call, boolean attempted) {
        JSObject result = new JSObject();
        result.put("attempted", attempted);
        call.resolve(result);
    }
}
