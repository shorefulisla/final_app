# 🔐 Authentication Flow - Visual Guide

## Current Implementation (After Changes)

```
┌─────────────────────────────────────────────────────────────────┐
│                         APP STARTS                               │
│                     (index.tsx runs)                             │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Check Firebase Auth  │
              │  Is user logged in?   │
              └──────────┬────────────┘
                         │
           ┌─────────────┴─────────────┐
           │                           │
           ▼ YES                       ▼ NO
    ┌──────────────┐          ┌───────────────────┐
    │              │          │ Check AsyncStorage │
    │  HOME SCREEN │          │  'hasRegistered'?  │
    │   (tabs)     │          └─────────┬──────────┘
    │              │                    │
    └──────────────┘        ┌───────────┴───────────┐
                            │                       │
                            ▼ 'true'                ▼ null/false
                     ┌─────────────┐         ┌──────────────┐
                     │             │         │              │
                     │ LOGIN SCREEN│         │ SIGNUP SCREEN│
                     │             │         │              │
                     └──────┬──────┘         └──────┬───────┘
                            │                       │
                            │                       ▼
                            │              ┌─────────────────┐
                            │              │ User Registers  │
                            │              │ & Signs Out     │
                            │              └────────┬────────┘
                            │                       │
                            │                       ▼
                            │              ┌─────────────────┐
                            │              │ Save Flag:      │
                            │              │ hasRegistered   │
                            │              │ = 'true'        │
                            │              └────────┬────────┘
                            │                       │
                            │                       ▼
                            │              ┌─────────────────┐
                            │              │ Show Alert      │
                            │              │ "Registration   │
                            │              │  Successful!"   │
                            │              └────────┬────────┘
                            │                       │
                            │                       ▼
                            └───────────────────────┤
                                                    │
                                                    ▼
                                           ┌─────────────┐
                                           │             │
                                           │ LOGIN SCREEN│
                                           │             │
                                           └──────┬──────┘
                                                  │
                                                  ▼
                                           ┌──────────────┐
                                           │              │
                                           │  HOME SCREEN │
                                           │   (tabs)     │
                                           │              │
                                           └──────────────┘
```

---

## 🎯 Three Different User Scenarios

### 📱 Scenario A: FIRST TIME USER (Never Installed Before)

```
Day 1 - First Install:
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Open    │ ──▶ │  SIGNUP  │ ──▶ │  LOGIN   │ ──▶ │   HOME   │
│   App    │     │  SCREEN  │     │  SCREEN  │     │  SCREEN  │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                 ▲
                      │                 │
                      └─────Register────┘
                           Sign Out
                      AsyncStorage: true
```

---

### 🔁 Scenario B: RETURNING USER (Registered, Not Logged In)

```
Day 2+ - Opening App Again:
┌──────────┐     ┌──────────┐     ┌──────────┐
│  Open    │ ──▶ │  LOGIN   │ ──▶ │   HOME   │
│   App    │     │  SCREEN  │     │  SCREEN  │
└──────────┘     └──────────┘     └──────────┘
    │
    └─ Checks AsyncStorage: 'hasRegistered' = 'true'
       Skips Signup Screen ✅
```

---

### ⚡ Scenario C: ALREADY LOGGED IN USER

```
Opening App While Logged In:
┌──────────┐                      ┌──────────┐
│  Open    │ ─────────────────▶  │   HOME   │
│   App    │   (Direct Route)     │  SCREEN  │
└──────────┘                      └──────────┘
    │
    └─ Firebase Auth Active ✅
       No Auth Screens Shown
```

---

## 🔄 Logout Flow

```
User Clicks Logout:
┌──────────┐     ┌──────────┐     ┌──────────┐
│   HOME   │ ──▶ │ signOut()│ ──▶ │  LOGIN   │
│  SCREEN  │     │ Firebase │     │  SCREEN  │
└──────────┘     └──────────┘     └──────────┘

Note: AsyncStorage still has 'hasRegistered' = 'true'
So next time app opens → LOGIN screen (not signup)
```

---

## 📊 AsyncStorage State Diagram

```
┌─────────────────────────────────────────────────────────┐
│              AsyncStorage Key: 'hasRegistered'          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Initial State (Fresh Install):                         │
│  ┌─────────┐                                           │
│  │  null   │ ──▶ Shows SIGNUP screen                   │
│  └─────────┘                                           │
│                                                         │
│  After Signup Complete:                                 │
│  ┌─────────┐                                           │
│  │ 'true'  │ ──▶ Shows LOGIN screen on next launch     │
│  └─────────┘                                           │
│                                                         │
│  Persists Forever Until:                                │
│  • App is uninstalled                                   │
│  • App data is cleared                                  │
│  • Manually removed with removeItem()                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🎬 Screen Flow Animation (Text Version)

```
FIRST TIME USER JOURNEY:
═══════════════════════════════════════════════════════

⏱️  T=0s:  App opens
📱 Screen: [Loading...]

⏱️  T=1s:  Check: User logged in? NO
           Check: hasRegistered? NO
📱 Screen: [SIGNUP] ✅

⏱️  T=2s:  User fills form...

⏱️  T=10s: User clicks "Sign Up"
📱 Screen: [SIGNUP - Loading...]

⏱️  T=12s: Registration complete
           AsyncStorage.setItem('hasRegistered', 'true')
           signOut()
📱 Alert:  "Registration Successful!"

⏱️  T=13s: User clicks OK on alert
📱 Screen: [LOGIN] ✅

⏱️  T=14s: User enters credentials...

⏱️  T=20s: User clicks "Log In"
📱 Screen: [LOGIN - Loading...]

⏱️  T=22s: Login successful
📱 Screen: [HOME] ✅

═══════════════════════════════════════════════════════

RETURNING USER JOURNEY:
═══════════════════════════════════════════════════════

⏱️  T=0s:  App opens
📱 Screen: [Loading...]

⏱️  T=1s:  Check: User logged in? NO
           Check: hasRegistered? YES ('true')
📱 Screen: [LOGIN] ✅ (Skipped Signup!)

⏱️  T=2s:  User enters credentials...

⏱️  T=8s:  User clicks "Log In"
📱 Screen: [LOGIN - Loading...]

⏱️  T=10s: Login successful
📱 Screen: [HOME] ✅

═══════════════════════════════════════════════════════

ALREADY LOGGED IN USER:
═══════════════════════════════════════════════════════

⏱️  T=0s:  App opens
📱 Screen: [Loading...]

⏱️  T=1s:  Check: User logged in? YES ✅
📱 Screen: [HOME] ✅ (Direct!)

═══════════════════════════════════════════════════════
```

---

## 🗂️ File Dependency Graph

```
┌────────────────┐
│   index.tsx    │ ◀─── Entry Point (Root)
│ (App Launcher) │
└────────┬───────┘
         │
         ├──────▶ AsyncStorage (Check: hasRegistered)
         ├──────▶ Firebase Auth (Check: current user)
         │
         └────── Routes to one of:
                 │
    ┌────────────┼────────────┐
    ▼            ▼            ▼
┌──────────┐ ┌──────────┐ ┌──────────┐
│ signup   │ │  login   │ │   Home   │
│  .tsx    │ │  .tsx    │ │ (tabs)   │
└──────────┘ └──────────┘ └──────────┘
    │            │
    │            │
    └─────┬──────┘
          │
          ▼
    ┌──────────────┐
    │  Firebase    │
    │ Auth + Store │
    └──────────────┘
```

---

## ✅ Checklist for Testing

```
☐ Test 1: Fresh Install
   ├─ [ ] Uninstall app completely
   ├─ [ ] Reinstall
   ├─ [ ] Open → Should see SIGNUP
   ├─ [ ] Register → See success alert
   ├─ [ ] Click OK → Go to LOGIN
   ├─ [ ] Login → Go to HOME
   └─ [ ] ✅ PASS

☐ Test 2: Second Launch (Not Logged In)
   ├─ [ ] Close app (don't kill)
   ├─ [ ] Force quit app
   ├─ [ ] Reopen → Should see LOGIN (not signup)
   ├─ [ ] Login → Go to HOME
   └─ [ ] ✅ PASS

☐ Test 3: Stay Logged In
   ├─ [ ] Login successfully
   ├─ [ ] Close app
   ├─ [ ] Reopen → Should go directly to HOME
   └─ [ ] ✅ PASS

☐ Test 4: Logout and Reopen
   ├─ [ ] From HOME, logout
   ├─ [ ] Close app
   ├─ [ ] Reopen → Should see LOGIN (not signup)
   └─ [ ] ✅ PASS
```

---

**Legend:**
- 🟢 Green = Success State
- 🔵 Blue = Processing State
- 🟡 Yellow = Decision Point
- ⚪ White = User Action Required

