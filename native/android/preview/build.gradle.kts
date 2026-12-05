plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "dev.selfui.preview"
    compileSdk = 36

    defaultConfig {
        applicationId = "dev.selfui.preview.live"
        // Required only by the preview host to address its own dialog/popup windows.
        minSdk = 29
        targetSdk = 36
    }

    buildFeatures { compose = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin { jvmToolchain(17) }

dependencies {
    implementation(project(":selfui"))
    implementation(platform("androidx.compose:compose-bom:2025.09.01"))
}
