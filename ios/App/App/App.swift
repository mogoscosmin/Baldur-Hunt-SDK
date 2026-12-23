import SwiftUI
import Capacitor

@main
struct CapacitorApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            ZStack {
                // The game's dark sea fills the strips next to the notch and under the home bar.
                Color(red: 2 / 255, green: 23 / 255, blue: 28 / 255).ignoresSafeArea()
                // The game stays inside the safe area: nothing under the notch, the rounded corners or the home bar.
                // The keyboard does not shrink the game; the web view scrolls the field into view itself.
                CapacitorView()
                    .ignoresSafeArea(.keyboard)
                    .onOpenURL { url in
                        SceneDelegateProxy.shared.handle(openURL: url)
                    }
                    .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                        SceneDelegateProxy.shared.handle(userActivity: activity)
                    }
            }
            .statusBarHidden(true)
            .persistentSystemOverlays(.hidden)
        }
    }
}
