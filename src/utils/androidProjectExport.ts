import JSZip from 'jszip';

export interface AndroidFileItem {
  path: string;
  name: string;
  category: 'gradle' | 'manifest' | 'model' | 'dao' | 'database' | 'viewmodel' | 'screen' | 'util' | 'theme';
  description: string;
  content: string;
}

export const ANDROID_FILES: AndroidFileItem[] = [
  {
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    category: 'gradle',
    description: 'Android Studio root project settings & plugin repositories',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "LifeManager"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    name: 'build.gradle.kts',
    category: 'gradle',
    description: 'Project-level Gradle configuration',
    content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.27" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    category: 'gradle',
    description: 'App module Gradle build file with Jetpack Compose, Room, WorkManager & Navigation',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.lifemanager.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.lifemanager.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 3
        versionName = "2.1.0"
        buildConfigField("String", "UPDATE_MANIFEST_URL", "\\"https://ais-pre-fmjpwsg6r6tt2kq32cfhln-631593580204.asia-northeast1.run.app/version.json\\"")

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")

    val composeBom = platform("androidx.compose:compose-bom:2024.11.00")
    implementation(composeBom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3:1.3.1")
    implementation("androidx.compose.material:material-icons-extended")

    implementation("androidx.navigation:navigation-compose:2.8.4")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    implementation("androidx.work:work-runtime-ktx:2.10.0")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    category: 'manifest',
    description: 'Application manifest with launcher icon, internet & auto-update install permissions',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:name=".LifeManagerApp"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="લાઇફ મેનેજર"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
`,
  },
  {
    path: 'app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    category: 'gradle',
    description: 'ProGuard keep rules for Room, Compose & AppUpdateManager',
    content: `-keep class com.lifemanager.app.model.** { *; }
-keep class com.lifemanager.app.utils.ApkUpdateInfo { *; }
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    name: 'ic_launcher.xml',
    category: 'manifest',
    description: 'Adaptive 3D launcher icon configuration',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    name: 'ic_launcher_background.xml',
    category: 'manifest',
    description: 'Warm saffron adaptive icon background',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#EA580C" android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    name: 'ic_launcher_foreground.xml',
    category: 'manifest',
    description: 'Sun & crescent moon Panchang launcher vector icon',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M54,32a22,22 0 1,0 0,44a22,22 0 1,0 0,-44z" />
    <path
        android:fillColor="#EA580C"
        android:pathData="M59,40a14,14 0 1,0 0,28a11,11 0 1,1 0,-28z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/xml/file_paths.xml',
    name: 'file_paths.xml',
    category: 'manifest',
    description: 'FileProvider paths allowing in-app APK auto-update installation',
    content: `<?xml version="1.0" encoding="utf-8"?>
<paths>
    <external-files-path name="apk_updates" path="Download/" />
    <cache-path name="cache_apks" path="/" />
</paths>
`,
  },
  {
    path: '.github/workflows/build-apk.yml',
    name: 'build-apk.yml',
    category: 'gradle',
    description: 'Zero-touch GitHub Actions workflow to build & publish Auto-Update APK + version.json',
    content: `name: Auto-Build & Release APK

on:
  push:
    branches: [ main, master ]
    tags: [ 'v*' ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Build Life Manager APK
        run: gradle assembleDebug --no-daemon

      - name: Prepare Auto-Update APK & version.json
        run: |
          mkdir -p release-dist
          cp app/build/outputs/apk/debug/app-debug.apk release-dist/LifeManager-AutoUpdate.apk
          cat <<EOF > release-dist/version.json
          {
            "versionCode": 3,
            "versionName": "2.1.0",
            "apkUrl": "https://github.com/\${{ github.repository }}/releases/download/latest-apk/LifeManager-AutoUpdate.apk",
            "releaseNotes": "Gujarati Maas Monthly Calendar & Auto-Update APK"
          }
          EOF

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: LifeManager-AutoUpdate-APK
          path: release-dist/

      - name: Publish Auto-Update APK Release
        uses: softprops/action-gh-release@v2
        with:
          tag_name: latest-apk
          name: Life Manager Auto-Update APK
          files: |
            release-dist/LifeManager-AutoUpdate.apk
            release-dist/version.json
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/Expense.kt',
    name: 'Expense.kt',
    category: 'model',
    description: 'Room Entity for unified Income & Expense transactions with Gujarati categories and family member tagging',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "expenses")
data class Expense(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val type: String = "expense", // income or expense
    val title: String,
    val category: String,
    val amount: Double,
    val date: String, // YYYY-MM-DD
    val time: String = "12:00",
    val note: String = "",
    val paymentMethod: String = "upi",
    val account: String = "Primary",
    val familyMember: String = "Self",
    val createdAt: Long = System.currentTimeMillis()
) {
    fun getCategoryGujarati(): String = when (category) {
        "Food" -> "ખોરાક / હોટલ"
        "Grocery" -> "કરિયાણું / શાકભાજી"
        "Travel" -> "મુસાફરી / પેટ્રોલ"
        "Shopping" -> "ખરીદી / કપડાં"
        "Bills" -> "બિલ / રિચાર્જ"
        "Rent" -> "ભાડું / ઘર ખર્ચ"
        "Medical" -> "દવા & હોસ્પિટલ"
        "Education" -> "શિક્ષણ & ફી"
        "EMI" -> "લોન હપ્તો (EMI)"
        "Insurance" -> "વીમા પ્રીમિયમ"
        "Entertainment" -> "મનોરંજન / પ્રવાસ"
        "Personal Care" -> "પર્સનલ કેર / સલૂન"
        "Vehicle" -> "વાહન સર્વિસ / રિપેર"
        "Family & Gifts" -> "પ્રસંગ / ભેટ / દાન"
        "Investment" -> "બચત / SIP / FD"
        "Salary" -> "પગાર (Salary)"
        "Business" -> "વ્યવસાય / ધંધો"
        "Freelance" -> "ફ્રીલાન્સ / કામ"
        "Interest" -> "બેંક વ્યાજ"
        "Rent Income" -> "ભાડાની આવક"
        "Bonus" -> "બોનસ / કમિશન"
        "Gift" -> "ભેટ / શગુન"
        "Refund" -> "રિફંડ / કેશબેક"
        "Other Income" -> "અન્ય આવક"
        else -> category
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/Loan.kt',
    name: 'Loan.kt',
    category: 'model',
    description: 'Room Entity for Loans & EMI tracking with due day and installment counts',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "loans")
data class Loan(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val loanType: String = "home",
    val lender: String,
    val accountRef: String = "",
    val originalAmount: Double,
    val outstandingAmount: Double,
    val interestRate: Double = 8.5,
    val emiAmount: Double,
    val startDate: String,
    val dueDay: Int = 5,
    val totalInstallments: Int = 60,
    val paidInstallments: Int = 0,
    val familyMember: String = "Self",
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/Budget.kt',
    name: 'Budget.kt',
    category: 'model',
    description: 'Room Entity for Monthly Category Budgets',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "budgets")
data class Budget(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val category: String,
    val monthlyLimit: Double,
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/GroceryItem.kt',
    name: 'GroceryItem.kt',
    category: 'model',
    description: 'Room Entity for grocery checklists and quantity tracking',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "groceries")
data class GroceryItem(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val quantity: String,
    val estimatedPrice: Double = 0.0,
    val isBought: Boolean = false,
    val category: String = "General",
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/ShoppingItem.kt',
    name: 'ShoppingItem.kt',
    category: 'model',
    description: 'Room Entity for shopping mall / marketplace purchases',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "shopping_items")
data class ShoppingItem(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val storeName: String,
    val price: Double = 0.0,
    val isBought: Boolean = false,
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/Reminder.kt',
    name: 'Reminder.kt',
    category: 'model',
    description: 'Room Entity for reminders with type, priority, family member and date/time',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "reminders")
data class Reminder(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val title: String,
    val date: String,
    val time: String,
    val type: String,
    val isCompleted: Boolean = false,
    val notes: String = "",
    val priority: String = "medium",
    val familyMember: String = "Self",
    val createdAt: Long = System.currentTimeMillis()
) {
    fun getTypeGujarati(): String = when (type.lowercase()) {
        "bill" -> "બિલ ચુકવણી"
        "medicine" -> "દવાનો સમય"
        "insurance" -> "વીમા પ્રીમિયમ"
        "service" -> "સર્વિસ"
        "document" -> "ડોક્યુમેન્ટ"
        "birthday" -> "જન્મદિવસ"
        "investment" -> "રોકાણ"
        "personal" -> "વ્યક્તિગત કાર્ય"
        else -> "સામાન્ય યાદી"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/Bill.kt',
    name: 'Bill.kt',
    category: 'model',
    description: 'Room Entity for utility bills, frequencies and due dates',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "bills")
data class Bill(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val billName: String,
    val dueDate: String,
    val amount: Double,
    val billType: String = "electricity",
    val frequency: String = "monthly",
    val isPaid: Boolean = false,
    val paidDate: String = "",
    val accountNumber: String = "",
    val familyMember: String = "Self",
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/Insurance.kt',
    name: 'Insurance.kt',
    category: 'model',
    description: 'Room Entity for LIC, Mediclaim and vehicle insurance policies',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "insurance_records")
data class Insurance(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val insuranceType: String = "lic",
    val policyName: String,
    val company: String,
    val policyNumber: String = "",
    val premiumAmount: Double,
    val frequency: String = "yearly",
    val premiumDate: String,
    val renewalDate: String,
    val expiryDate: String = "",
    val familyMember: String = "Self",
    val contactNumber: String = "",
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/MedicalRecord.kt',
    name: 'MedicalRecord.kt',
    category: 'model',
    description: 'Room Entity for medicines, dosages and doctor visits',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "medical_records")
data class MedicalRecord(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val medicineName: String,
    val dosage: String,
    val timeSlots: String,
    val doctorName: String = "",
    val nextVisitDate: String = "",
    val notes: String = "",
    val isActive: Boolean = true,
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/model/NoteTask.kt',
    name: 'NoteTask.kt',
    category: 'model',
    description: 'Room Entity for quick to-dos and notes',
    content: `package com.lifemanager.app.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "note_tasks")
data class NoteTask(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val title: String,
    val content: String,
    val isDone: Boolean = false,
    val tags: String = "",
    val createdAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/ExpenseDao.kt',
    name: 'ExpenseDao.kt',
    category: 'dao',
    description: 'Room DAO for Income & Expense queries and monthly totals',
    content: `package com.lifemanager.app.data

import androidx.room.*
import com.lifemanager.app.model.Expense
import kotlinx.coroutines.flow.Flow

@Dao
interface ExpenseDao {
    @Query("SELECT * FROM expenses ORDER BY date DESC, id DESC")
    fun getAllExpenses(): Flow<List<Expense>>

    @Query("SELECT SUM(amount) FROM expenses WHERE type = 'expense' AND strftime('%Y-%m', date) = :yearMonth")
    fun getMonthlyTotal(yearMonth: String): Flow<Double?>

    @Query("SELECT SUM(amount) FROM expenses WHERE type = 'expense'")
    fun getTotalSpent(): Flow<Double?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertExpense(expense: Expense): Long

    @Update
    suspend fun updateExpense(expense: Expense)

    @Delete
    suspend fun deleteExpense(expense: Expense)
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/GroceryDao.kt',
    name: 'GroceryDao.kt',
    category: 'dao',
    description: 'Room DAO for grocery checklist',
    content: `package com.lifemanager.app.data

import androidx.room.*
import com.lifemanager.app.model.GroceryItem
import kotlinx.coroutines.flow.Flow

@Dao
interface GroceryDao {
    @Query("SELECT * FROM groceries ORDER BY isBought ASC, id DESC")
    fun getAllGroceries(): Flow<List<GroceryItem>>

    @Query("SELECT COUNT(*) FROM groceries WHERE isBought = 0")
    fun getPendingCount(): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(item: GroceryItem): Long

    @Update
    suspend fun update(item: GroceryItem)

    @Delete
    suspend fun delete(item: GroceryItem)
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/ShoppingDao.kt',
    name: 'ShoppingDao.kt',
    category: 'dao',
    description: 'Room DAO for shopping items',
    content: `package com.lifemanager.app.data

import androidx.room.*
import com.lifemanager.app.model.ShoppingItem
import kotlinx.coroutines.flow.Flow

@Dao
interface ShoppingDao {
    @Query("SELECT * FROM shopping_items ORDER BY isBought ASC, id DESC")
    fun getAllShopping(): Flow<List<ShoppingItem>>

    @Query("SELECT COUNT(*) FROM shopping_items WHERE isBought = 0")
    fun getPendingCount(): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(item: ShoppingItem): Long

    @Update
    suspend fun update(item: ShoppingItem)

    @Delete
    suspend fun delete(item: ShoppingItem)
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/ReminderDao.kt',
    name: 'ReminderDao.kt',
    category: 'dao',
    description: 'Room DAO for personal & bill reminders',
    content: `package com.lifemanager.app.data

import androidx.room.*
import com.lifemanager.app.model.Reminder
import kotlinx.coroutines.flow.Flow

@Dao
interface ReminderDao {
    @Query("SELECT * FROM reminders ORDER BY isCompleted ASC, date ASC, time ASC")
    fun getAllReminders(): Flow<List<Reminder>>

    @Query("SELECT * FROM reminders WHERE isCompleted = 0 ORDER BY date ASC, time ASC LIMIT 5")
    fun getUpcomingReminders(): Flow<List<Reminder>>

    @Query("SELECT COUNT(*) FROM reminders WHERE isCompleted = 0")
    fun getPendingCount(): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(reminder: Reminder): Long

    @Update
    suspend fun update(reminder: Reminder)

    @Delete
    suspend fun delete(reminder: Reminder)
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/OtherDaos.kt',
    name: 'OtherDaos.kt',
    category: 'dao',
    description: 'DAOs for Loans, Budgets, Bills, Insurance, Medical & Notes',
    content: `package com.lifemanager.app.data

import androidx.room.*
import com.lifemanager.app.model.*
import kotlinx.coroutines.flow.Flow

@Dao
interface LoanDao {
    @Query("SELECT * FROM loans ORDER BY id DESC")
    fun getAllLoans(): Flow<List<Loan>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(loan: Loan): Long

    @Update
    suspend fun update(loan: Loan)

    @Delete
    suspend fun delete(loan: Loan)
}

@Dao
interface BudgetDao {
    @Query("SELECT * FROM budgets ORDER BY category ASC")
    fun getAllBudgets(): Flow<List<Budget>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(budget: Budget): Long

    @Delete
    suspend fun delete(budget: Budget)
}

@Dao
interface BillDao {
    @Query("SELECT * FROM bills ORDER BY isPaid ASC, dueDate ASC")
    fun getAllBills(): Flow<List<Bill>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(bill: Bill): Long

    @Update
    suspend fun update(bill: Bill)

    @Delete
    suspend fun delete(bill: Bill)
}

@Dao
interface InsuranceDao {
    @Query("SELECT * FROM insurance_records ORDER BY renewalDate ASC")
    fun getAllInsurance(): Flow<List<Insurance>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(insurance: Insurance): Long

    @Update
    suspend fun update(insurance: Insurance)

    @Delete
    suspend fun delete(insurance: Insurance)
}

@Dao
interface MedicalDao {
    @Query("SELECT * FROM medical_records ORDER BY isActive DESC, id DESC")
    fun getAllMedical(): Flow<List<MedicalRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(record: MedicalRecord): Long

    @Update
    suspend fun update(record: MedicalRecord)

    @Delete
    suspend fun delete(record: MedicalRecord)
}

@Dao
interface NoteDao {
    @Query("SELECT * FROM note_tasks ORDER BY isDone ASC, id DESC")
    fun getAllNotes(): Flow<List<NoteTask>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(note: NoteTask): Long

    @Update
    suspend fun update(note: NoteTask)

    @Delete
    suspend fun delete(note: NoteTask)
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/AppDatabase.kt',
    name: 'AppDatabase.kt',
    category: 'database',
    description: 'Room Database v2 definition with Loans, Budgets, Income/Expense & Panchang modules',
    content: `package com.lifemanager.app.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.lifemanager.app.model.*

@Database(
    entities = [
        Expense::class,
        Loan::class,
        Budget::class,
        GroceryItem::class,
        ShoppingItem::class,
        Reminder::class,
        Bill::class,
        Insurance::class,
        MedicalRecord::class,
        NoteTask::class
    ],
    version = 2,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun expenseDao(): ExpenseDao
    abstract fun loanDao(): LoanDao
    abstract fun budgetDao(): BudgetDao
    abstract fun groceryDao(): GroceryDao
    abstract fun shoppingDao(): ShoppingDao
    abstract fun reminderDao(): ReminderDao
    abstract fun billDao(): BillDao
    abstract fun insuranceDao(): InsuranceDao
    abstract fun medicalDao(): MedicalDao
    abstract fun noteDao(): NoteDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "life_manager_db"
                ).fallbackToDestructiveMigration().build()
                INSTANCE = instance
                instance
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/data/LifeManagerRepository.kt',
    name: 'LifeManagerRepository.kt',
    category: 'database',
    description: 'Clean Architecture repository providing unified data access including Loans & Budgets',
    content: `package com.lifemanager.app.data

import com.lifemanager.app.model.*
import kotlinx.coroutines.flow.Flow

class LifeManagerRepository(private val db: AppDatabase) {
    val allExpenses: Flow<List<Expense>> = db.expenseDao().getAllExpenses()
    val totalSpent: Flow<Double?> = db.expenseDao().getTotalSpent()
    suspend fun insertExpense(expense: Expense) = db.expenseDao().insertExpense(expense)
    suspend fun updateExpense(expense: Expense) = db.expenseDao().updateExpense(expense)
    suspend fun deleteExpense(expense: Expense) = db.expenseDao().deleteExpense(expense)

    val allLoans: Flow<List<Loan>> = db.loanDao().getAllLoans()
    suspend fun insertLoan(loan: Loan) = db.loanDao().insert(loan)
    suspend fun updateLoan(loan: Loan) = db.loanDao().update(loan)
    suspend fun deleteLoan(loan: Loan) = db.loanDao().delete(loan)

    val allBudgets: Flow<List<Budget>> = db.budgetDao().getAllBudgets()
    suspend fun insertBudget(budget: Budget) = db.budgetDao().insert(budget)
    suspend fun deleteBudget(budget: Budget) = db.budgetDao().delete(budget)

    val allGroceries: Flow<List<GroceryItem>> = db.groceryDao().getAllGroceries()
    val pendingGroceryCount: Flow<Int> = db.groceryDao().getPendingCount()
    suspend fun insertGrocery(item: GroceryItem) = db.groceryDao().insert(item)
    suspend fun updateGrocery(item: GroceryItem) = db.groceryDao().update(item)
    suspend fun deleteGrocery(item: GroceryItem) = db.groceryDao().delete(item)

    val allShopping: Flow<List<ShoppingItem>> = db.shoppingDao().getAllShopping()
    suspend fun insertShopping(item: ShoppingItem) = db.shoppingDao().insert(item)
    suspend fun updateShopping(item: ShoppingItem) = db.shoppingDao().update(item)
    suspend fun deleteShopping(item: ShoppingItem) = db.shoppingDao().delete(item)

    val allReminders: Flow<List<Reminder>> = db.reminderDao().getAllReminders()
    val upcomingReminders: Flow<List<Reminder>> = db.reminderDao().getUpcomingReminders()
    val pendingReminderCount: Flow<Int> = db.reminderDao().getPendingCount()
    suspend fun insertReminder(reminder: Reminder) = db.reminderDao().insert(reminder)
    suspend fun updateReminder(reminder: Reminder) = db.reminderDao().update(reminder)
    suspend fun deleteReminder(reminder: Reminder) = db.reminderDao().delete(reminder)

    val allBills: Flow<List<Bill>> = db.billDao().getAllBills()
    suspend fun insertBill(bill: Bill) = db.billDao().insert(bill)
    suspend fun updateBill(bill: Bill) = db.billDao().update(bill)
    suspend fun deleteBill(bill: Bill) = db.billDao().delete(bill)

    val allInsurance: Flow<List<Insurance>> = db.insuranceDao().getAllInsurance()
    suspend fun insertInsurance(insurance: Insurance) = db.insuranceDao().insert(insurance)
    suspend fun deleteInsurance(insurance: Insurance) = db.insuranceDao().delete(insurance)

    val allMedical: Flow<List<MedicalRecord>> = db.medicalDao().getAllMedical()
    suspend fun insertMedical(med: MedicalRecord) = db.medicalDao().insert(med)
    suspend fun deleteMedical(med: MedicalRecord) = db.medicalDao().delete(med)

    val allNotes: Flow<List<NoteTask>> = db.noteDao().getAllNotes()
    suspend fun insertNote(note: NoteTask) = db.noteDao().insert(note)
    suspend fun deleteNote(note: NoteTask) = db.noteDao().delete(note)
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/viewmodel/LifeManagerViewModel.kt',
    name: 'LifeManagerViewModel.kt',
    category: 'viewmodel',
    description: 'Jetpack Compose ViewModel managing StateFlows for Transactions, Loans, Budgets & all modules',
    content: `package com.lifemanager.app.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.lifemanager.app.data.AppDatabase
import com.lifemanager.app.data.LifeManagerRepository
import com.lifemanager.app.model.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

class LifeManagerViewModel(application: Application) : AndroidViewModel(application) {
    private val repository: LifeManagerRepository

    val expenses: StateFlow<List<Expense>>
    val loans: StateFlow<List<Loan>>
    val budgets: StateFlow<List<Budget>>
    val groceries: StateFlow<List<GroceryItem>>
    val shopping: StateFlow<List<ShoppingItem>>
    val reminders: StateFlow<List<Reminder>>
    val upcomingReminders: StateFlow<List<Reminder>>
    val bills: StateFlow<List<Bill>>
    val insuranceList: StateFlow<List<Insurance>>
    val medicalList: StateFlow<List<MedicalRecord>>
    val notes: StateFlow<List<NoteTask>>

    val pendingGroceryCount: StateFlow<Int>
    val pendingReminderCount: StateFlow<Int>
    val totalSpent: StateFlow<Double?>

    init {
        val db = AppDatabase.getDatabase(application)
        repository = LifeManagerRepository(db)

        expenses = repository.allExpenses.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        loans = repository.allLoans.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        budgets = repository.allBudgets.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        groceries = repository.allGroceries.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        shopping = repository.allShopping.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        reminders = repository.allReminders.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        upcomingReminders = repository.upcomingReminders.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        bills = repository.allBills.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        insuranceList = repository.allInsurance.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        medicalList = repository.allMedical.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        notes = repository.allNotes.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

        pendingGroceryCount = repository.pendingGroceryCount.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)
        pendingReminderCount = repository.pendingReminderCount.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)
        totalSpent = repository.totalSpent.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0.0)
    }

    fun addExpense(title: String, category: String, amount: Double, date: String, note: String, type: String = "expense", familyMember: String = "Self") {
        viewModelScope.launch {
            repository.insertExpense(Expense(type = type, title = title, category = category, amount = amount, date = date, note = note, familyMember = familyMember))
        }
    }
    fun deleteExpense(expense: Expense) = viewModelScope.launch { repository.deleteExpense(expense) }

    fun addLoan(loan: Loan) = viewModelScope.launch { repository.insertLoan(loan) }
    fun payEmi(loan: Loan) = viewModelScope.launch {
        val nextPaid = (loan.paidInstallments + 1).coerceAtMost(loan.totalInstallments)
        val nextOut = (loan.outstandingAmount - loan.emiAmount).coerceAtLeast(0.0)
        repository.updateLoan(loan.copy(paidInstallments = nextPaid, outstandingAmount = nextOut))
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        repository.insertExpense(Expense(type = "expense", title = "\${loan.lender} EMI", category = "EMI", amount = loan.emiAmount, date = today, familyMember = loan.familyMember))
    }
    fun deleteLoan(loan: Loan) = viewModelScope.launch { repository.deleteLoan(loan) }

    fun saveBudget(category: String, monthlyLimit: Double) = viewModelScope.launch {
        repository.insertBudget(Budget(category = category, monthlyLimit = monthlyLimit))
    }
    fun deleteBudget(budget: Budget) = viewModelScope.launch { repository.deleteBudget(budget) }

    fun toggleReminderCompleted(reminder: Reminder) = viewModelScope.launch {
        repository.updateReminder(reminder.copy(isCompleted = !reminder.isCompleted))
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/utils/ChoghadiyaCalculator.kt',
    name: 'ChoghadiyaCalculator.kt',
    category: 'util',
    description: 'Authentic Vedic Choghadiya calculation logic in Kotlin with day/night slots and Gujarati names',
    content: `package com.lifemanager.app.utils

import java.util.Calendar

data class ChoghadiyaSlotData(
    val name: String,
    val nameGujarati: String,
    val quality: String,
    val qualityGujarati: String,
    val startTime: String,
    val endTime: String,
    val isDay: Boolean
)

object ChoghadiyaCalculator {
    private val cycle = listOf("Udveg", "Char", "Labh", "Amrut", "Kal", "Shubh", "Rog")
    private val dayStartIndex = listOf(0, 3, 6, 2, 5, 1, 4)
    private val nightStartIndex = listOf(5, 1, 4, 0, 3, 6, 2)

    fun getGujaratiName(name: String): String = when (name) {
        "Amrut" -> "અમૃત"
        "Shubh" -> "શુભ"
        "Labh" -> "લાભ"
        "Char" -> "ચલ"
        "Udveg" -> "ઉદ્વેગ"
        "Kal" -> "કાળ"
        "Rog" -> "રોગ"
        else -> name
    }

    fun getQuality(name: String): Pair<String, String> = when (name) {
        "Amrut" -> Pair("Best", "સર્વોત્તમ / શ્રેષ્ઠ")
        "Shubh" -> Pair("Good", "શુભ / ઉત્તમ")
        "Labh" -> Pair("Gain", "લાભકારી")
        "Char" -> Pair("Neutral", "સામાન્ય / ચંચળ")
        "Udveg" -> Pair("Bad", "અશુભ / ચિંતા")
        "Kal" -> Pair("Bad", "અશુભ / કષ્ટ")
        "Rog" -> Pair("Bad", "અશુભ / નુકસાન")
        else -> Pair("Neutral", "સામાન્ય")
    }

    fun getSunriseSunsetMin(
        calendar: Calendar,
        lat: Double = 23.0225,
        lng: Double = 72.5714
    ): Pair<Double, Double> {
        val istCal = (calendar.clone() as Calendar).apply {
            timeZone = java.util.TimeZone.getTimeZone("Asia/Kolkata")
        }
        val dayOfYear = istCal.get(Calendar.DAY_OF_YEAR)
        val daysInYear = istCal.getActualMaximum(Calendar.DAY_OF_YEAR).toDouble()
        val rad = Math.PI / 180.0
        val gamma = (2.0 * Math.PI / daysInYear) * (dayOfYear - 1)
        val eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma))
        val decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma)
        val cosH = (Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)).coerceIn(-1.0, 1.0)
        val haDeg = Math.acos(cosH) / rad
        val solarNoonMin = 720.0 - 4.0 * lng - eqTime + 330.0
        val sunriseMin = Math.round(solarNoonMin - haDeg * 4.0).toDouble()
        val sunsetMin = Math.round(solarNoonMin + haDeg * 4.0).toDouble()
        return Pair(sunriseMin, sunsetMin)
    }

    fun calculateSlots(
        calendar: Calendar = Calendar.getInstance(java.util.TimeZone.getTimeZone("Asia/Kolkata")),
        lat: Double = 23.0225,
        lng: Double = 72.5714
    ): Pair<List<ChoghadiyaSlotData>, List<ChoghadiyaSlotData>> {
        val istCal = (calendar.clone() as Calendar).apply {
            timeZone = java.util.TimeZone.getTimeZone("Asia/Kolkata")
        }
        val weekday = istCal.get(Calendar.DAY_OF_WEEK) - 1
        val dayStart = dayStartIndex[weekday]
        val nightStart = nightStartIndex[weekday]

        val (sunriseMin, sunsetMin) = getSunriseSunsetMin(istCal, lat, lng)
        val nextCal = (istCal.clone() as Calendar).apply { add(Calendar.DAY_OF_YEAR, 1) }
        val (nextSunriseMin, _) = getSunriseSunsetMin(nextCal, lat, lng)

        val daySlotLen = (sunsetMin - sunriseMin) / 8.0
        val nightSlotLen = (1440.0 - sunsetMin + nextSunriseMin) / 8.0

        val daySlots = (0..7).map { i ->
            val type = cycle[(dayStart + i) % 7]
            val (qEn, qGu) = getQuality(type)
            val startMin = Math.round(sunriseMin + i * daySlotLen).toInt()
            val endMin = Math.round(sunriseMin + (i + 1) * daySlotLen).toInt()
            ChoghadiyaSlotData(type, getGujaratiName(type), qEn, qGu, formatTime(startMin), formatTime(endMin), true)
        }

        val nightSlots = (0..7).map { i ->
            val type = cycle[(nightStart + i * 5) % 7]
            val (qEn, qGu) = getQuality(type)
            val startMin = Math.round(sunsetMin + i * nightSlotLen).toInt()
            val endMin = Math.round(sunsetMin + (i + 1) * nightSlotLen).toInt()
            ChoghadiyaSlotData(type, getGujaratiName(type), qEn, qGu, formatTime(startMin), formatTime(endMin), false)
        }

        return Pair(daySlots, nightSlots)
    }

    private fun formatTime(totalMinutes: Int): String {
        val normalized = ((totalMinutes % 1440) + 1440) % 1440
        val h = normalized / 60
        val m = normalized % 60
        val ampm = if (h >= 12) "PM" else "AM"
        val displayH = if (h % 12 == 0) 12 else h % 12
        return String.format("%02d:%02d %s", displayH, m, ampm)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/utils/GujaratiCalendarUtils.kt',
    name: 'GujaratiCalendarUtils.kt',
    category: 'util',
    description: 'Vikram Samvat, Gujarati months, Tithi, Paksha & Sidereal Nakshatra calculation',
    content: `package com.lifemanager.app.utils

import java.util.Calendar
import java.util.TimeZone

data class GujaratiDate(
    val vikramSamvat: Int,
    val monthNameGu: String,
    val monthNameEn: String,
    val paksha: String,
    val tithi: String,
    val nakshatra: String,
    val festivals: List<String>
)

object GujaratiCalendarUtils {
    private const val RAD = Math.PI / 180.0
    private const val J2000_MS = 946728000000L

    private val nakshatras = listOf(
        "અશ્વિની", "ભરણી", "કૃત્તિકા", "રોહિણી", "મૃગશીર્ષ", "આર્દ્રા",
        "પુનર્વસુ", "પુષ્ય", "આશ્લેષા", "મઘા", "પૂર્વા ફાલ્ગુની", "ઉત્તરા ફાલ્ગુની",
        "હસ્ત", "ચિત્રા", "સ્વાતિ", "વિશાખા", "અનુરાધા", "જ્યેષ્ઠા",
        "મૂળ", "પૂર્વાષાઢા", "ઉત્તરાષાઢા", "શ્રવણ", "ધનિષ્ઠા", "શતભિષા",
        "પૂર્વા ભાદ્રપદ", "ઉત્તરા ભાદ્રપદ", "રેવતી"
    )

    private val moonTerms = listOf(
        intArrayOf(0, 0, 1, 0, 6288774), intArrayOf(2, 0, -1, 0, 1274027),
        intArrayOf(2, 0, 0, 0, 658314), intArrayOf(0, 0, 2, 0, 213618),
        intArrayOf(0, 1, 0, 0, -185116), intArrayOf(0, 0, 0, 2, -114332),
        intArrayOf(2, 0, -2, 0, 58793), intArrayOf(2, -1, -1, 0, 57066),
        intArrayOf(2, 0, 1, 0, 53322), intArrayOf(2, -1, 0, 0, 45758),
        intArrayOf(0, 1, -1, 0, -40923), intArrayOf(1, 0, 0, 0, -34720),
        intArrayOf(0, 1, 1, 0, -30383), intArrayOf(2, 0, 0, -2, 15327),
        intArrayOf(0, 0, 1, 2, -12528), intArrayOf(0, 0, 1, -2, 10980),
        intArrayOf(4, 0, -1, 0, 10675), intArrayOf(0, 0, 3, 0, 10034),
        intArrayOf(4, 0, -2, 0, 8548), intArrayOf(2, 1, -1, 0, -7888),
        intArrayOf(2, 1, 0, 0, -6766), intArrayOf(1, 0, -1, 0, -5163),
        intArrayOf(1, 1, 0, 0, 4987), intArrayOf(2, -1, 1, 0, 4036)
    )

    private fun norm360(deg: Double): Double = ((deg % 360.0) + 360.0) % 360.0

    private fun computePositions(utcMs: Long): Triple<Double, Double, Double> {
        val d = (utcMs - J2000_MS).toDouble() / 86400000.0
        val t = d / 36525.0
        val t2 = t * t
        val t3 = t2 * t
        val t4 = t3 * t
        val omega = (125.04452 - 1934.136261 * t) * RAD
        val deltaPsi = (-17.20 * Math.sin(omega) - 1.32 * Math.sin(2 * (280.4665 + 36000.7698 * t) * RAD)) / 3600.0

        val l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t2
        val m = (357.52911 + 35999.05029 * t - 0.0001537 * t2) * RAD
        val c = (1.914602 - 0.004817 * t - 0.000014 * t2) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m)
        val sunLong = norm360(l0 + c - 0.00569 + deltaPsi)

        val lPrime = 218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841.0 - t4 / 65194000.0
        val dArg = (297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868.0 - t4 / 113065000.0) * RAD
        val mMoon = (134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699.0 - t4 / 14712000.0) * RAD
        val f = (93.2720950 + 483202.0175233 * t - 0.0036539 * t2 - t3 / 3526000.0 + t4 / 863310000.0) * RAD
        val e = 1.0 - 0.002516 * t - 0.0000074 * t2
        val a1 = (119.75 + 131.849 * t) * RAD
        val a2 = (53.09 + 479264.290 * t) * RAD

        var sigmaL = 0.0
        for (term in moonTerms) {
            val arg = term[0] * dArg + term[1] * m + term[2] * mMoon + term[3] * f
            val absM = kotlin.math.abs(term[1])
            val factor = if (absM == 1) e else if (absM == 2) e * e else 1.0
            sigmaL += term[4] * factor * Math.sin(arg)
        }
        sigmaL += 3958.0 * Math.sin(a1) + 1962.0 * Math.sin(lPrime * RAD - f) + 318.0 * Math.sin(a2)
        val moonLong = norm360(lPrime + sigmaL / 1000000.0 + deltaPsi)

        val ayanamsha = 23.8570 + 1.396888 * t + deltaPsi
        val siderealSun = norm360(sunLong - ayanamsha)
        val siderealMoon = norm360(moonLong - ayanamsha)
        val elongation = norm360(moonLong - sunLong)
        return Triple(elongation, siderealSun, siderealMoon)
    }

    private fun findNewMoonMs(approxMs: Long): Long {
        var t = approxMs.toDouble()
        for (i in 0..5) {
            var e = computePositions(t.toLong()).first
            if (e > 180.0) e -= 360.0
            if (kotlin.math.abs(e) < 0.0005) break
            var e2 = computePositions((t + 3600000.0).toLong()).first
            if (e2 > 180.0) e2 -= 360.0
            val rate = if ((e2 - e) != 0.0) (e2 - e) * 24.0 else 12.19075
            t -= (e / rate) * 86400000.0
        }
        return t.toLong()
    }

    fun getTodayGujaratiDate(calendar: Calendar = Calendar.getInstance()): GujaratiDate {
        val istCal = (calendar.clone() as Calendar).apply {
            timeZone = TimeZone.getTimeZone("Asia/Kolkata")
        }
        val year = istCal.get(Calendar.YEAR)
        val month = istCal.get(Calendar.MONTH)
        val day = istCal.get(Calendar.DAY_OF_MONTH)
        val (sunriseMin, _) = ChoghadiyaCalculator.getSunriseSunsetMin(istCal)
        val istSunrise = Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata")).apply {
            set(year, month, day, 0, 0, 0)
            set(Calendar.MILLISECOND, 0)
            add(Calendar.MINUTE, sunriseMin.toInt())
        }
        val sunriseMs = istSunrise.timeInMillis
        val (diff, _, siderealMoon) = computePositions(sunriseMs)

        val rawTithi = Math.min(30, Math.max(1, (diff / 12.0).toInt() + 1))
        val isSud = rawTithi <= 15
        val paksha = if (isSud) "સુદ" else "વદ"
        val tithiNum = if (isSud) rawTithi else rawTithi - 15

        val tithiNames = listOf(
            "એકમ", "બીજ", "ત્રીજ", "ચોથ", "પાંચમ", "છઠ્ઠ", "સાતમ", "આઠમ",
            "નોમ", "દસમ", "અગિયારસ", "બારસ", "તેરસ", "ચૌદશ",
            if (isSud) "પૂનમ" else "અમાસ"
        )
        val tithiName = tithiNames.getOrElse(tithiNum - 1) { "તિથિ \$tithiNum" }
        val nakIndex = (siderealMoon / (360.0 / 27.0)).toInt().coerceIn(0, 26)

        val synodicMonthMs = (29.530588853 * 86400000.0).toLong()
        val n1 = findNewMoonMs(sunriseMs - ((diff / 360.0) * synodicMonthMs).toLong())
        val n2 = findNewMoonMs(n1 + synodicMonthMs)
        val rashi1 = (computePositions(n1).second / 30.0).toInt().coerceIn(0, 11)
        val rashi2 = (computePositions(n2).second / 30.0).toInt().coerceIn(0, 11)
        val isAdhika = rashi1 == rashi2
        val monthIdx = if (isAdhika) (rashi2 + 1) % 12 else rashi2

        val monthNamesByRashi = listOf(
            Pair("ચૈત્ર", "Chaitra"), Pair("વૈશાખ", "Vaishakh"), Pair("જેઠ", "Jeth"),
            Pair("અષાઢ", "Ashadh"), Pair("શ્રાવણ", "Shravan"), Pair("ભાદરવો", "Bhadarvo"),
            Pair("આસો", "Aso"), Pair("કારતક", "Kartik"), Pair("માગશર", "Magshar"),
            Pair("પોષ", "Posh"), Pair("મહા", "Maha"), Pair("ફાગણ", "Fagan")
        )
        val (baseGu, baseEn) = monthNamesByRashi[monthIdx]
        val monthGu = if (isAdhika) "અધિક \$baseGu" else baseGu
        val monthEn = if (isAdhika) "Adhika \$baseEn" else baseEn
        val isNewYearQuarter = month >= 9 && (baseEn == "Kartik" || baseEn == "Magshar" || baseEn == "Posh")
        val vs = if (isNewYearQuarter) year + 57 else year + 56

        return GujaratiDate(vs, monthGu, monthEn, paksha, tithiName, nakshatras[nakIndex], emptyList())
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/MainActivity.kt',
    name: 'MainActivity.kt',
    category: 'screen',
    description: 'Jetpack Compose root activity',
    content: `package com.lifemanager.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.lifemanager.app.ui.navigation.LifeManagerNavGraph
import com.lifemanager.app.ui.viewmodel.LifeManagerViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: LifeManagerViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    LifeManagerNavGraph(viewModel = viewModel)
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/LifeManagerApp.kt',
    name: 'LifeManagerApp.kt',
    category: 'database',
    description: 'Application class initializing notification channels',
    content: `package com.lifemanager.app

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

class LifeManagerApp : Application() {
    override fun onCreate() {
        super.onCreate()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "life_manager_reminders",
                "Life Manager Reminders",
                NotificationManager.IMPORTANCE_HIGH
            )
            getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/navigation/LifeManagerNavGraph.kt',
    name: 'LifeManagerNavGraph.kt',
    category: 'screen',
    description: 'Compose Navigation Graph with Dashboard, Income/Expenses, Loans & EMI, and Choghadiya',
    content: `package com.lifemanager.app.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.compose.*
import com.lifemanager.app.ui.screens.*
import com.lifemanager.app.ui.viewmodel.LifeManagerViewModel

sealed class Screen(val route: String, val titleGu: String, val icon: ImageVector) {
    object Dashboard : Screen("dashboard", "ડેશબોર્ડ", Icons.Default.Dashboard)
    object Expenses : Screen("expenses", "આવક-ખર્ચ", Icons.Default.AccountBalanceWallet)
    object Calendar : Screen("calendar", "ગુજરાતી માસ", Icons.Default.CalendarMonth)
    object Loans : Screen("loans", "લોન & EMI", Icons.Default.AccountBalance)
    object Choghadiya : Screen("choghadiya", "ચોઘડિયા", Icons.Default.WbSunny)
}

@Composable
fun LifeManagerNavGraph(viewModel: LifeManagerViewModel) {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route
    val bottomItems = listOf(Screen.Dashboard, Screen.Expenses, Screen.Calendar, Screen.Loans, Screen.Choghadiya)

    Scaffold(
        bottomBar = {
            NavigationBar {
                bottomItems.forEach { screen ->
                    NavigationBarItem(
                        icon = { Icon(screen.icon, contentDescription = screen.titleGu) },
                        label = { Text(screen.titleGu) },
                        selected = currentRoute == screen.route,
                        onClick = {
                            navController.navigate(screen.route) {
                                popUpTo(navController.graph.startDestinationId) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = Screen.Dashboard.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(Screen.Dashboard.route) { DashboardScreen(viewModel) }
            composable(Screen.Expenses.route) { ExpenseScreen(viewModel) }
            composable(Screen.Calendar.route) { GujaratiCalendarScreen() }
            composable(Screen.Loans.route) { LoansScreen(viewModel) }
            composable(Screen.Choghadiya.route) { ChoghadiyaScreen() }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/screens/DashboardScreen.kt',
    name: 'DashboardScreen.kt',
    category: 'screen',
    description: 'Compose Dashboard screen with Panchang, Summary & Auto-Update APK banner',
    content: `package com.lifemanager.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lifemanager.app.BuildConfig
import com.lifemanager.app.ui.viewmodel.LifeManagerViewModel
import com.lifemanager.app.utils.ApkUpdateInfo
import com.lifemanager.app.utils.AppUpdateManager
import com.lifemanager.app.utils.GujaratiCalendarUtils
import com.lifemanager.app.utils.UpdateCheckResult
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(viewModel: LifeManagerViewModel) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val totalSpent by viewModel.totalSpent.collectAsState()
    val loans by viewModel.loans.collectAsState()
    val panchang = remember { GujaratiCalendarUtils.getTodayGujaratiDate() }
    var availableUpdate by remember { mutableStateOf<ApkUpdateInfo?>(null) }
    var updateStatusText by remember { mutableStateOf<String?>(null) }
    var checkingUpdate by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        when (val result = AppUpdateManager.checkForUpdateStatus()) {
            is UpdateCheckResult.UpdateAvailable -> availableUpdate = result.info
            else -> Unit
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("લાઇફ મેનેજર v\${BuildConfig.VERSION_NAME}") },
                actions = {
                    TextButton(
                        enabled = !checkingUpdate,
                        onClick = {
                            scope.launch {
                                checkingUpdate = true
                                when (val res = AppUpdateManager.checkForUpdateStatus()) {
                                    is UpdateCheckResult.UpdateAvailable -> {
                                        availableUpdate = res.info
                                        updateStatusText = null
                                    }
                                    is UpdateCheckResult.UpToDate -> {
                                        availableUpdate = null
                                        updateStatusText = "તમારું APK લેટેસ્ટ વર્ઝન v\${BuildConfig.VERSION_NAME} પર છે ✓"
                                    }
                                    is UpdateCheckResult.Error -> {
                                        updateStatusText = "અપડેટ સર્વર હાલ ઉપલબ્ધ નથી."
                                    }
                                }
                                checkingUpdate = false
                            }
                        }
                    ) {
                        Text(if (checkingUpdate) "ચકાસે છે..." else "અપડેટ")
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            updateStatusText?.let { msg ->
                item {
                    Card(
                        shape = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF5F5F4))
                    ) {
                        Text(msg, modifier = Modifier.padding(12.dp), fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                }
            }
            availableUpdate?.let { update ->
                item {
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFECFDF5))
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("નવું APK વર્ઝન v\${update.versionName} ઉપલબ્ધ છે!", fontWeight = FontWeight.Bold, color = Color(0xFF065F46))
                            if (update.releaseNotes.isNotBlank()) {
                                Text(update.releaseNotes, fontSize = 12.sp, color = Color(0xFF047857))
                            }
                            Button(
                                onClick = { AppUpdateManager.downloadAndInstallApk(context, update.apkUrl, update.versionName) },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669))
                            ) {
                                Text("ઓટો અપડેટ ઇન્સ્ટોલ કરો")
                            }
                        }
                    }
                }
            }
            item {
                Card(shape = RoundedCornerShape(16.dp)) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text("વિ.સં. \${panchang.vikramSamvat} \${panchang.monthNameGu} \${panchang.paksha} \${panchang.tithi}", fontWeight = FontWeight.Bold, fontSize = 18.sp)
                        Text("નક્ષત્ર: \${panchang.nakshatra}", fontSize = 13.sp)
                    }
                }
            }
            item {
                Card(shape = RoundedCornerShape(16.dp)) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text("કુલ ખર્ચ", fontSize = 13.sp)
                        Text("₹\${String.format("%.0f", totalSpent ?: 0.0)}", fontWeight = FontWeight.Bold, fontSize = 22.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("ચાલુ લોન: \${loans.size}", fontSize = 13.sp)
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/screens/ExpenseScreen.kt',
    name: 'ExpenseScreen.kt',
    category: 'screen',
    description: 'Compose Income & Expense screen with Add Dialog',
    content: `package com.lifemanager.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lifemanager.app.ui.viewmodel.LifeManagerViewModel
import java.text.SimpleDateFormat
import java.util.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ExpenseScreen(viewModel: LifeManagerViewModel) {
    val expenses by viewModel.expenses.collectAsState()
    var showAddType by remember { mutableStateOf<String?>(null) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("આવક-ખર્ચ") },
                actions = {
                    TextButton(onClick = { showAddType = "expense" }) { Text("+ ખર્ચ") }
                    TextButton(onClick = { showAddType = "income" }) { Text("+ આવક") }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(expenses) { exp ->
                Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                    Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(exp.title, fontWeight = FontWeight.Bold)
                            Text("\${exp.getCategoryGujarati()} • \${exp.date}", fontSize = 12.sp)
                        }
                        val sign = if (exp.type == "income") "+" else "-"
                        Text("\$sign₹\${String.format("%.0f", exp.amount)}", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }

    if (showAddType != null) {
        val currentType = showAddType ?: "expense"
        var title by remember { mutableStateOf("") }
        var amount by remember { mutableStateOf("") }
        var note by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showAddType = null },
            title = { Text(if (currentType == "income") "નવી આવક ઉમેરો" else "નવો ખર્ચ ઉમેરો") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("વિગત") })
                    OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text("રકમ (₹)") })
                    OutlinedTextField(value = note, onValueChange = { note = it }, label = { Text("નોંધ (વૈકલ્પિક)") })
                }
            },
            confirmButton = {
                Button(onClick = {
                    val amt = amount.toDoubleOrNull() ?: 0.0
                    if (title.isNotEmpty() && amt > 0) {
                        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
                        val defaultCat = if (currentType == "income") "Salary" else "Food"
                        viewModel.addExpense(title, defaultCat, amt, today, note, currentType, "Self")
                        showAddType = null
                    }
                }) { Text("સાચવો") }
            },
            dismissButton = { TextButton(onClick = { showAddType = null }) { Text("રદ કરો") } }
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/screens/LoansScreen.kt',
    name: 'LoansScreen.kt',
    category: 'screen',
    description: 'Loans & EMI tracker screen with installment progress and Pay EMI button',
    content: `package com.lifemanager.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lifemanager.app.ui.viewmodel.LifeManagerViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LoansScreen(viewModel: LifeManagerViewModel) {
    val loans by viewModel.loans.collectAsState()

    Scaffold(topBar = { TopAppBar(title = { Text("લોન & EMI ટ્રેકર") }) }) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(loans) { loan ->
                Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp)) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(loan.lender, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        Text("બાકી: ₹\${String.format("%.0f", loan.outstandingAmount)} • EMI: ₹\${String.format("%.0f", loan.emiAmount)}", fontSize = 13.sp)
                        LinearProgressIndicator(
                            progress = { if (loan.totalInstallments > 0) loan.paidInstallments.toFloat() / loan.totalInstallments else 0f },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Button(onClick = { viewModel.payEmi(loan) }) { Text("EMI ભરો") }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/screens/ChoghadiyaScreen.kt',
    name: 'ChoghadiyaScreen.kt',
    category: 'screen',
    description: 'Choghadiya Compose screen with Day & Night tabs',
    content: `package com.lifemanager.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.lifemanager.app.utils.ChoghadiyaCalculator

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChoghadiyaScreen() {
    var selectedTab by remember { mutableStateOf(0) }
    val (daySlots, nightSlots) = remember { ChoghadiyaCalculator.calculateSlots() }
    val slots = if (selectedTab == 0) daySlots else nightSlots

    Scaffold(topBar = { TopAppBar(title = { Text("આજના ચોઘડિયા") }) }) { padding ->
        Column(modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp)) {
            TabRow(selectedTabIndex = selectedTab) {
                Tab(selected = selectedTab == 0, onClick = { selectedTab = 0 }, text = { Text("દિવસ") })
                Tab(selected = selectedTab == 1, onClick = { selectedTab = 1 }, text = { Text("રાત્રિ") })
            }
            Spacer(modifier = Modifier.height(10.dp))
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(slots) { slot ->
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Row(modifier = Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("\${slot.nameGujarati} (\${slot.qualityGujarati})", fontWeight = FontWeight.Bold)
                            Text("\${slot.startTime} - \${slot.endTime}")
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/utils/AppUpdateManager.kt',
    name: 'AppUpdateManager.kt',
    category: 'util',
    description: 'In-app APK Auto-Update checker, downloader & FileProvider installer',
    content: `package com.lifemanager.app.utils

import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.core.content.FileProvider
import com.lifemanager.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

data class ApkUpdateInfo(
    val versionCode: Int,
    val versionName: String,
    val apkUrl: String,
    val releaseNotes: String
)

sealed class UpdateCheckResult {
    data class UpdateAvailable(val info: ApkUpdateInfo) : UpdateCheckResult()
    object UpToDate : UpdateCheckResult()
    data class Error(val message: String) : UpdateCheckResult()
}

object AppUpdateManager {
    suspend fun checkForUpdateStatus(manifestUrl: String = BuildConfig.UPDATE_MANIFEST_URL): UpdateCheckResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val conn = (URL(manifestUrl).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 8000
                    readTimeout = 8000
                }
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                val json = JSONObject(text)
                val remoteCode = json.optInt("versionCode", BuildConfig.VERSION_CODE)
                val apkUrl = json.optString("apkUrl", "")
                if (remoteCode > BuildConfig.VERSION_CODE && apkUrl.isNotBlank()) {
                    UpdateCheckResult.UpdateAvailable(
                        ApkUpdateInfo(
                            versionCode = remoteCode,
                            versionName = json.optString("versionName", "Latest"),
                            apkUrl = apkUrl,
                            releaseNotes = json.optString("releaseNotesGu", json.optString("releaseNotes", ""))
                        )
                    )
                } else {
                    UpdateCheckResult.UpToDate
                }
            }.getOrElse { UpdateCheckResult.Error(it.message ?: "Network error") }
        }

    fun downloadAndInstallApk(context: Context, apkUrl: String, versionName: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.packageManager.canRequestPackageInstalls()) {
            val permIntent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:\${context.packageName}")
            ).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(permIntent)
            return
        }

        val fileName = "LifeManager-v\$versionName.apk"
        val destFile = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), fileName)
        if (destFile.exists()) destFile.delete()

        val request = DownloadManager.Request(Uri.parse(apkUrl))
            .setTitle("Life Manager Update v\$versionName")
            .setDescription("Downloading latest Gujarati Maas & Finance APK...")
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, fileName)

        val dm = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val downloadId = dm.enqueue(request)

        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                val id = intent?.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L) ?: -1L
                if (id == downloadId) {
                    runCatching { context.unregisterReceiver(this) }
                    val apkUri = FileProvider.getUriForFile(
                        context,
                        "\${context.packageName}.fileprovider",
                        destFile
                    )
                    val installIntent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(apkUri, "application/vnd.android.package-archive")
                        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION
                    }
                    context.startActivity(installIntent)
                }
            }
        }
        val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            context.registerReceiver(receiver, filter)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/lifemanager/app/ui/screens/GujaratiCalendarScreen.kt',
    name: 'GujaratiCalendarScreen.kt',
    category: 'screen',
    description: 'Compose Monthly Calendar Grid with Gujarati Maas, Tithi & Vikram Samvat',
    content: `package com.lifemanager.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lifemanager.app.utils.GujaratiCalendarUtils
import java.util.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GujaratiCalendarScreen() {
    val todayCal = remember { Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata")) }
    var viewYear by remember { mutableIntStateOf(todayCal.get(Calendar.YEAR)) }
    var viewMonth by remember { mutableIntStateOf(todayCal.get(Calendar.MONTH)) }
    var selectedDay by remember { mutableIntStateOf(todayCal.get(Calendar.DAY_OF_MONTH)) }

    val selectedCal = remember(viewYear, viewMonth, selectedDay) {
        Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata")).apply {
            set(viewYear, viewMonth, selectedDay, 12, 0, 0)
        }
    }
    val selectedInfo = remember(selectedCal) { GujaratiCalendarUtils.getTodayGujaratiDate(selectedCal) }

    val daysInMonth = remember(viewYear, viewMonth) {
        Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata")).apply {
            set(viewYear, viewMonth, 1)
        }.getActualMaximum(Calendar.DAY_OF_MONTH)
    }

    val weekdays = listOf("રવિ", "સોમ", "મંગળ", "બુધ", "ગુરુ", "શુક્ર", "શનિ")

    Scaffold(topBar = { TopAppBar(title = { Text("ગુજરાતી માસ કેલેન્ડર") }) }) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = Color(0xFF1E1B4B))) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text("વિ.સં. \${selectedInfo.vikramSamvat}", color = Color(0xFFFBBF24), fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("\${selectedInfo.monthNameGu} \${selectedInfo.paksha} \${selectedInfo.tithi}", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp)
                        Text("નક્ષત્ર: \${selectedInfo.nakshatra}", color = Color(0xFFD6D3D1), fontSize = 13.sp)
                    }
                }
            }
            item {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    TextButton(onClick = {
                        if (viewMonth == 0) { viewMonth = 11; viewYear -= 1 } else viewMonth -= 1
                        selectedDay = 1
                    }) { Text("◀ પાછલો") }
                    Text("\${viewYear} / \${viewMonth + 1} · \${selectedInfo.monthNameGu}", fontWeight = FontWeight.Bold)
                    TextButton(onClick = {
                        if (viewMonth == 11) { viewMonth = 0; viewYear += 1 } else viewMonth += 1
                        selectedDay = 1
                    }) { Text("આગળ ▶") }
                }
            }
            item {
                Row(modifier = Modifier.fillMaxWidth()) {
                    weekdays.forEach { wd ->
                        Text(wd, modifier = Modifier.weight(1f), textAlign = TextAlign.Center, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
            item {
                val firstDayOffset = remember(viewYear, viewMonth) {
                    Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata")).apply {
                        set(viewYear, viewMonth, 1)
                    }.get(Calendar.DAY_OF_WEEK) - 1
                }
                val totalCells = firstDayOffset + daysInMonth
                LazyVerticalGrid(
                    columns = GridCells.Fixed(7),
                    modifier = Modifier.fillMaxWidth().height(340.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    items(totalCells) { index ->
                        if (index < firstDayOffset) {
                            Box(modifier = Modifier.height(52.dp))
                        } else {
                            val dayNum = index - firstDayOffset + 1
                            val cellCal = Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata")).apply {
                                set(viewYear, viewMonth, dayNum, 12, 0, 0)
                            }
                            val cellInfo = GujaratiCalendarUtils.getTodayGujaratiDate(cellCal)
                            val isSelected = dayNum == selectedDay
                            Column(
                                modifier = Modifier
                                    .height(52.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (isSelected) Color(0xFFEA580C) else Color(0xFFF5F5F4))
                                    .clickable { selectedDay = dayNum }
                                    .padding(3.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Text("\$dayNum", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = if (isSelected) Color.White else Color.Black)
                                Text("\${cellInfo.paksha} \${cellInfo.tithi}", fontSize = 9.sp, maxLines = 1, color = if (isSelected) Color(0xFFFFEDD5) else Color(0xFFEA580C))
                            }
                        }
                    }
                }
            }
        }
    }
}
`,
  },
];

export async function generateAndroidStudioZip(): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder('LifeManagerAndroid');
  if (!root) throw new Error('Could not create zip folder');

  for (const file of ANDROID_FILES) {
    root.file(file.path, file.content);
  }

  root.file(
    'README.md',
    `# Life Manager (લાઇફ મેનેજર) — Auto-Update Android APK Project
All-in-one daily life & family organizer (Kotlin + Jetpack Compose + Room DB v2) with built-in OTA APK Auto-Update and Gujarati Maas Monthly Calendar.

## Modules Included
- **In-App APK Auto-Updater** (\`AppUpdateManager.kt\`): Checks \`version.json\` on launch, downloads newer signed APKs via \`DownloadManager\`, and triggers package installer via \`FileProvider\`.
- **Gujarati Maas Monthly Calendar** (\`GujaratiCalendarScreen.kt\`): Interactive monthly grid displaying Gregorian dates alongside Gujarati Vikram Samvat Maas, Paksha, Tithi, and Nakshatra.
- **GitHub Actions Auto-APK Workflow** (\`.github/workflows/build-apk.yml\`): Push this project to GitHub to automatically compile and publish downloadable \`.apk\` artifacts.
- Unified Income & Expense Transactions (Self / Family & Account tracking)
- Loans & EMI Tracker with Installment progress & Pay EMI logging
- Vedic Choghadiya Timings (Day & Night)

## How to Build APK
1. Open this folder in **Android Studio** -> \`Build > Build Bundle(s) / APK(s) > Build APK(s)\`, OR
2. Push to GitHub and download the built APK from the **Actions** tab.
`
  );

  return await zip.generateAsync({ type: 'blob' });
}
