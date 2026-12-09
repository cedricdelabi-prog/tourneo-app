package com.cedricdelabi.tourneo;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TourneoReviewPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
