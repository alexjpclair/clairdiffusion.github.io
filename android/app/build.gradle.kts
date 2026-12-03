plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "io.github.clairdiffusion.carte"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.clairdiffusion.carte"
        minSdk = 24
        targetSdk = 35
        versionCode = 3
        versionName = "2.1"
    }

    // Signature : la cle n'est jamais dans le depot. Elle est fournie par variables
    // d'environnement (secrets GitHub Actions, ou export local avant compilation).
    val keystorePath = System.getenv("CARTE_KEYSTORE_FILE")
    signingConfigs {
        if (keystorePath != null) {
            create("release") {
                storeFile = file(keystorePath)
                storePassword = System.getenv("CARTE_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("CARTE_KEY_ALIAS")
                keyPassword = System.getenv("CARTE_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (keystorePath != null) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    // Generation du QR code (solution de repli si le telephone de l'ami n'a pas le NFC).
    implementation("com.google.zxing:core:3.5.3")
    testImplementation("junit:junit:4.13.2")
}
