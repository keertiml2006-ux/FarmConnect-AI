import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

const translations = {
  en: {
    chooseLanguage: 'Choose language',
    assistantTitle: 'FarmConnect assistant',
    assistantSubtitle: 'Agricultural help and job matching',
    assistantGreeting: 'Hello! Ask me about agricultural work or how to use FarmConnect.',
    assistantPlaceholder: 'Type a question...',
    assistantSend: 'Send',
    assistantOpen: 'Open FarmConnect assistant',
    assistantClose: 'Close assistant',
    assistantMinimize: 'Minimize assistant',
    assistantMic: 'Speak your question',
    assistantThinking: 'Preparing an answer...',
    assistantFallback: 'Basic guidance',
    assistantReadNotifications: 'Read my notifications',
    assistantNoNotifications: 'You have no unread notifications.',
    assistantClearHistory: 'Clear chat history',
    assistantActionPostJob: 'Open job posting',
    assistantActionFindJobs: 'Find agricultural jobs',
    assistantSuggestedWorkers: 'Find workers for weeding in Mandya at ₹600/day',
    assistantSuggestedJobs: 'Find agricultural jobs for me',
    assistantSuggestedHelp: 'How does FarmConnect matching work?',
    assistantSourceDatabase: 'Database results',
    assistantSourceFallback: 'Basic guidance',
    assistantSourceAI: 'AI response',
    assistantWorkerMatches: 'Matching registered workers',
    assistantJobMatches: 'Matching available jobs',
    assistantMatch: 'Match',
    assistantExperience: 'Experience',
    assistantExperienceYears: 'years',
    assistantAvailability: 'Availability',
    assistantCrop: 'Crop',
    assistantDate: 'Work date',
    assistantLocation: 'Location',
    assistantError: 'The assistant could not reply. Please try again.',
    languageSelectionTitle: 'Choose your language',
    languageSelectionHelp: 'Select a language to continue to registration.',
    languageContinue: 'Continue to registration',
    languageSaveFailed: 'Your language changed on this device, but could not be saved to your account.',
    registrationTitle: 'Join the Agricultural Network',
    registrationSubtitle: 'Create an account to find or offer agricultural work.',
    accountType: 'Choose account type',
    farmer: 'Farmer / Landowner',
    worker: 'Agricultural Worker',
    farmerHelp: 'Hire workers and machinery',
    workerHelp: 'Find nearby farm work',
    equipmentProvider: 'Machinery / Equipment Provider',
    equipmentProviderHelp: 'Offer machinery and farm services',
    equipmentMarketplace: 'Farm machinery and services',
    equipmentSubtitle: 'Browse providers and request the equipment you need.',
    equipmentSaved: 'Equipment listing saved.',
    saveEquipment: 'Save equipment',
    saving: 'Saving…',
    loading: 'Loading…',
    available: 'Available',
    notAvailable: 'Not available',
    markAvailable: 'Mark available',
    markUnavailable: 'Mark unavailable',
    requestAccepted: 'Machinery request accepted.',
    requestRejected: 'Machinery request declined.',
    startTime: 'Start time',
    workDuration: 'Work duration',
    durationExample: 'e.g. 4 hours',
    sending: 'Sending…',
    cancel: 'Cancel',
    providerBusinessName: 'Business or provider name',
    errorProviderBusinessName: 'Enter the business or provider name.',
    errorAvailabilityDays: 'Select at least one day when you are available.',
    workCategories: 'Farm activities you can do',
    selectMultipleActivities: 'Select all activities you can do',
    expectedWage: 'Expected daily wage (₹)',
    availabilityDays: 'Days you are available',
    activityPloughing: 'Ploughing',
    activitySowing: 'Sowing',
    activityTransplanting: 'Transplanting',
    activityWeeding: 'Weeding',
    activitySpraying: 'Spraying',
    activityIrrigation: 'Irrigation',
    activityHarvesting: 'Harvesting',
    activityPostHarvest: 'Post-harvest processing',
    dayMonday: 'Monday',
    dayTuesday: 'Tuesday',
    dayWednesday: 'Wednesday',
    dayThursday: 'Thursday',
    dayFriday: 'Friday',
    daySaturday: 'Saturday',
    daySunday: 'Sunday',
    navEquipment: 'Find Equipment',
    equipmentDashboard: 'Equipment provider dashboard',
    equipmentListings: 'My machinery',
    addEquipment: 'Add machinery',
    equipmentName: 'Equipment name',
    equipmentType: 'Equipment type',
    equipmentModel: 'Make and model',
    equipmentCharge: 'Service charge',
    chargeUnit: 'Charge per',
    perHour: 'Hour',
    perDay: 'Day',
    perJob: 'Job',
    equipmentDescription: 'Description',
    equipmentAvailability: 'Availability',
    bookingRequests: 'Machinery requests',
    requestEquipment: 'Request this equipment',
    sendRequest: 'Send request',
    requestSent: 'Your machinery request was sent.',
    accept: 'Accept',
    reject: 'Reject',
    pending: 'Pending',
    noEquipment: 'No equipment listings are available.',
    noEquipmentRequests: 'No machinery requests yet.',
    workLocation: 'Work location',
    requestMessage: 'Message to provider',
    legalName: 'Full name',
    mobile: 'Mobile number',
    email: 'Email address',
    password: 'Password',
    confirmPassword: 'Confirm password',
    village: 'Village / town',
    district: 'District',
    state: 'State',
    terms: 'I accept the FarmConnect AI Terms of Service and Privacy Policy.',
    registerFarmer: 'Register as Farmer',
    registerWorker: 'Register as Worker',
    registerProvider: 'Register as Equipment Provider',
    errorWorkCategory: 'Select at least one farm activity.',
    errorExpectedWage: 'Enter a daily wage greater than zero.',
    creatingAccount: 'Creating account…',
    assistedButton: 'Help me register',
    assistedTitle: 'Assisted worker registration',
    assistedHelp: 'Choose your language, then use the microphone beside a field or type with help from someone you trust. Passwords must be entered privately, not spoken.',
    standardForm: 'Use standard registration',
    voiceInstructions: 'Tap a microphone, speak clearly, and check the words before continuing.',
    speak: 'Speak',
    listening: 'Listening…',
    stopListening: 'Stop listening',
    voiceNotSupported: 'Voice input is not supported in this browser. You can still type.',
    voiceDenied: 'Microphone access was denied. Allow microphone access or type instead.',
    voiceError: 'Could not hear that. Please try again or type instead.',
    voiceNoMicrophone: 'No microphone was found. Connect a microphone or type instead.',
    voiceMicrophoneUnavailable: 'The microphone is busy or unavailable. Close other apps using it, then try again or type.',
    voicePermissionUnavailable: 'This page uses an HTTP network address, so the browser blocks microphone access. Open it through HTTPS (or localhost on this device), or type instead.',
    voiceNoSpeech: 'No speech was detected. Move closer to the microphone, speak clearly, or type instead.',
    voiceNetwork: 'Speech recognition could not reach its service. Check your internet connection and try again or type.',
    voiceServiceUnavailable: 'The browser speech service is unavailable. Try again later or type instead.',
    voiceLanguageUnsupported: 'Speech recognition does not support this language in this browser. Choose another language or type.',
    registrationSuccess: 'Registration successful. Please sign in.',
    errorName: 'Please enter your full name.',
    errorEmail: 'Please enter a valid email address.',
    errorMobile: 'Please enter a valid mobile number.',
    errorPassword: 'Password must contain at least 6 characters.',
    errorPasswordMatch: 'Passwords do not match.',
    errorVillage: 'Please enter your village or town.',
    errorDistrict: 'Please choose your district.',
    errorTerms: 'Please accept the terms to continue.',
    signInPrompt: 'Already have an account?',
    signIn: 'Sign in',
    jobSearch: 'job search',
    navHome: 'Home',
    navDashboard: 'Dashboard',
    navFindJobs: 'Find Jobs',
    navApplications: 'My Applications',
    navBookings: 'My Bookings',
    navProfile: 'My Profile',
    navMyJobs: 'My Jobs',
    navFindWorkers: 'Find Workers',
    navPostJob: 'Post a Job',
    navMore: 'More',
    navRecommended: 'Recommended Jobs',
    navAttendance: 'Attendance',
    navEarnings: 'Earnings',
    navNotifications: 'Notifications',
    navSettings: 'Settings',
    navLogout: 'Log out',
    availableJobs: 'Available farm jobs',
    jobsSubtitle: 'Open jobs posted by farmers',
    browseJobs: 'Browse all jobs',
    loadingJobs: 'Loading jobs…',
    noJobs: 'No open jobs right now',
    noJobsHelp: 'New farmer postings will appear here. Please check again later.',
    location: 'Location',
    openings: 'Workers needed',
    workDate: 'Work date',
    wage: 'Wage',
    posted: 'Posted',
    listen: 'Listen',
    stopReading: 'Stop reading',
    viewDetails: 'View details',
    viewJob: 'View Job',
    applyNow: 'Apply now',
    applying: 'Applying…',
    alreadyApplied: 'Applied',
    applicationSuccess: 'Your application was sent to the farmer.',
    applicationFailure: 'Could not send your application. Please try again.',
    fieldCondition: 'Field condition',
    scopeOfWork: 'Work to do',
    expectedAge: 'Expected age',
    expectedDeliverables: 'Work target',
    amenities: 'Food and facilities',
    duration: 'Duration',
    jobDescription: 'Job details',
    workerDashboard: 'Worker home',
    myAttendance: 'My attendance',
    myEarnings: 'My earnings',
    myProfile: 'My profile',
    skillsTitle: 'Choose your farm skills',
    skillsHelp: 'Tap the pictures that match work you can do.',
    skillPaddy: 'Paddy planting',
    skillTractor: 'Tractor plowing',
    skillSugarcane: 'Sugarcane harvesting',
    skillArecanut: 'Arecanut picking',
    skillDrone: 'Drone operation',
    skillIrrigation: 'Drip irrigation',
    skillCombine: 'Combine harvester',
    skillWeeding: 'Weeding',
    skillCoffee: 'Coffee picking',
    skillCotton: 'Cotton picking'
  },
  kn: {
    chooseLanguage: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    assistantTitle: 'FarmConnect ಸಹಾಯಕ',
    assistantSubtitle: 'ಕೃಷಿ ಸಹಾಯ ಮತ್ತು ಕೆಲಸದ ಹೊಂದಾಣಿಕೆ',
    assistantGreeting: 'ನಮಸ್ಕಾರ! ಕೃಷಿ ಕೆಲಸ ಅಥವಾ FarmConnect ಬಳಕೆಯ ಬಗ್ಗೆ ಕೇಳಿ.',
    assistantPlaceholder: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ...',
    assistantSend: 'ಕಳುಹಿಸಿ',
    assistantOpen: 'FarmConnect ಸಹಾಯಕ ತೆರೆಯಿರಿ',
    assistantClose: 'ಸಹಾಯಕ ಮುಚ್ಚಿ',
    assistantMinimize: 'ಸಹಾಯಕ ಚಿಕ್ಕದಾಗಿಸಿ',
    assistantMic: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಹೇಳಿ',
    assistantThinking: 'ಉತ್ತರ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...',
    assistantFallback: 'ಮೂಲ ಸಹಾಯ',
    assistantReadNotifications: 'ನನ್ನ ಸೂಚನೆಗಳನ್ನು ಓದಿ',
    assistantNoNotifications: 'ಓದದ ಸೂಚನೆಗಳಿಲ್ಲ.',
    assistantClearHistory: 'ಚಾಟ್ ಇತಿಹಾಸ ಅಳಿಸಿ',
    assistantActionPostJob: 'ಕೆಲಸ ಪ್ರಕಟಣೆ ತೆರೆಯಿರಿ',
    assistantActionFindJobs: 'ಕೃಷಿ ಕೆಲಸ ಹುಡುಕಿ',
    assistantSuggestedWorkers: 'ಮಂಡ್ಯದಲ್ಲಿ ₹600 ದಿನಗೂಲಿಗೆ ಕಳೆ ತೆಗೆಯುವ ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಿ',
    assistantSuggestedJobs: 'ನನಗೆ ಕೃಷಿ ಕೆಲಸಗಳನ್ನು ಹುಡುಕಿ',
    assistantSuggestedHelp: 'FarmConnect ಹೊಂದಾಣಿಕೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?',
    assistantSourceDatabase: 'ಡೇಟಾಬೇಸ್ ಫಲಿತಾಂಶಗಳು',
    assistantSourceFallback: 'ಮೂಲ ಸಹಾಯ',
    assistantSourceAI: 'AI ಉತ್ತರ',
    assistantWorkerMatches: 'ಹೊಂದುವ ನೋಂದಾಯಿತ ಕಾರ್ಮಿಕರು',
    assistantJobMatches: 'ಹೊಂದುವ ಲಭ್ಯ ಕೆಲಸಗಳು',
    assistantMatch: 'ಹೊಂದಾಣಿಕೆ',
    assistantExperience: 'ಅನುಭವ',
    assistantExperienceYears: 'ವರ್ಷ',
    assistantAvailability: 'ಲಭ್ಯತೆ',
    assistantCrop: 'ಬೆಳೆ',
    assistantDate: 'ಕೆಲಸದ ದಿನಾಂಕ',
    assistantLocation: 'ಸ್ಥಳ',
    assistantError: 'ಸಹಾಯಕ ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    languageSelectionTitle: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    languageSelectionHelp: 'ನೋಂದಣಿಗೆ ಮುಂದುವರಿಯಲು ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    languageContinue: 'ನೋಂದಣಿಗೆ ಮುಂದುವರಿಯಿರಿ',
    languageSaveFailed: 'ಈ ಸಾಧನದಲ್ಲಿ ಭಾಷೆ ಬದಲಾಗಿದೆ, ಆದರೆ ಖಾತೆಗೆ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    registrationTitle: 'ಕೃಷಿ ಕೆಲಸದ ಜಾಲಕ್ಕೆ ಸೇರಿ',
    registrationSubtitle: 'ಕೃಷಿ ಕೆಲಸ ಹುಡುಕಲು ಅಥವಾ ನೀಡಲು ಖಾತೆ ತೆರೆಯಿರಿ.',
    accountType: 'ಖಾತೆಯ ವಿಧ ಆಯ್ಕೆಮಾಡಿ',
    farmer: 'ರೈತ / ಭೂಮಾಲೀಕ',
    worker: 'ಕೃಷಿ ಕಾರ್ಮಿಕ',
    farmerHelp: 'ಕಾರ್ಮಿಕರು ಮತ್ತು ಯಂತ್ರಗಳನ್ನು ನೇಮಿಸಿ',
    workerHelp: 'ಹತ್ತಿರದ ಕೃಷಿ ಕೆಲಸ ಹುಡುಕಿ',
    equipmentProvider: 'ಯಂತ್ರೋಪಕರಣ ಒದಗಿಸುವವರು',
    equipmentProviderHelp: 'ಯಂತ್ರೋಪಕರಣ ಮತ್ತು ಕೃಷಿ ಸೇವೆ ಒದಗಿಸಿ',
    equipmentMarketplace: 'ಕೃಷಿ ಯಂತ್ರಗಳು ಮತ್ತು ಸೇವೆಗಳು',
    equipmentSubtitle: 'ಒದಗಿಸುವವರನ್ನು ನೋಡಿ ಬೇಕಾದ ಯಂತ್ರವನ್ನು ವಿನಂತಿಸಿ.',
    equipmentSaved: 'ಯಂತ್ರದ ಪಟ್ಟಿ ಉಳಿಸಲಾಗಿದೆ.',
    saveEquipment: 'ಯಂತ್ರವನ್ನು ಉಳಿಸಿ',
    saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
    available: 'ಲಭ್ಯವಿದೆ',
    notAvailable: 'ಲಭ್ಯವಿಲ್ಲ',
    markAvailable: 'ಲಭ್ಯವೆಂದು ಗುರುತಿಸಿ',
    markUnavailable: 'ಲಭ್ಯವಿಲ್ಲವೆಂದು ಗುರುತಿಸಿ',
    requestAccepted: 'ಯಂತ್ರದ ವಿನಂತಿಯನ್ನು ಒಪ್ಪಲಾಗಿದೆ.',
    requestRejected: 'ಯಂತ್ರದ ವಿನಂತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ.',
    startTime: 'ಪ್ರಾರಂಭ ಸಮಯ',
    workDuration: 'ಕೆಲಸದ ಅವಧಿ',
    durationExample: 'ಉದಾ. 4 ಗಂಟೆ',
    sending: 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…',
    cancel: 'ರದ್ದುಮಾಡಿ',
    providerBusinessName: 'ವ್ಯಾಪಾರ ಅಥವಾ ಒದಗಿಸುವವರ ಹೆಸರು',
    errorProviderBusinessName: 'ವ್ಯಾಪಾರ ಅಥವಾ ಒದಗಿಸುವವರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    errorAvailabilityDays: 'ನೀವು ಲಭ್ಯವಿರುವ ಕನಿಷ್ಠ ಒಂದು ದಿನವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    workCategories: 'ನೀವು ಮಾಡಬಲ್ಲ ಕೃಷಿ ಕೆಲಸಗಳು',
    selectMultipleActivities: 'ನೀವು ಮಾಡಬಲ್ಲ ಎಲ್ಲಾ ಕೆಲಸಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    expectedWage: 'ನಿರೀಕ್ಷಿತ ದಿನದ ಕೂಲಿ (₹)',
    availabilityDays: 'ನೀವು ಲಭ್ಯವಿರುವ ದಿನಗಳು',
    activityPloughing: 'ಉಳುಮೆ',
    activitySowing: 'ಬಿತ್ತನೆ',
    activityTransplanting: 'ನಾಟಿ',
    activityWeeding: 'ಕಳೆ ತೆಗೆಯುವುದು',
    activitySpraying: 'ಸಿಂಪಡಣೆ',
    activityIrrigation: 'ನೀರಾವರಿ',
    activityHarvesting: 'ಕೊಯ್ಲು',
    activityPostHarvest: 'ಕೊಯ್ಲಿನ ನಂತರದ ಸಂಸ್ಕರಣೆ',
    dayMonday: 'ಸೋಮವಾರ',
    dayTuesday: 'ಮಂಗಳವಾರ',
    dayWednesday: 'ಬುಧವಾರ',
    dayThursday: 'ಗುರುವಾರ',
    dayFriday: 'ಶುಕ್ರವಾರ',
    daySaturday: 'ಶನಿವಾರ',
    daySunday: 'ಭಾನುವಾರ',
    navEquipment: 'ಯಂತ್ರೋಪಕರಣ ಹುಡುಕಿ',
    equipmentDashboard: 'ಯಂತ್ರೋಪಕರಣ ಒದಗಿಸುವವರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    equipmentListings: 'ನನ್ನ ಯಂತ್ರಗಳು',
    addEquipment: 'ಯಂತ್ರ ಸೇರಿಸಿ',
    equipmentName: 'ಯಂತ್ರದ ಹೆಸರು',
    equipmentType: 'ಯಂತ್ರದ ಪ್ರಕಾರ',
    equipmentModel: 'ತಯಾರಕ ಮತ್ತು ಮಾದರಿ',
    equipmentCharge: 'ಸೇವಾ ಶುಲ್ಕ',
    chargeUnit: 'ಶುಲ್ಕದ ಅವಧಿ',
    perHour: 'ಗಂಟೆ',
    perDay: 'ದಿನ',
    perJob: 'ಕೆಲಸ',
    equipmentDescription: 'ವಿವರಣೆ',
    equipmentAvailability: 'ಲಭ್ಯತೆ',
    bookingRequests: 'ಯಂತ್ರದ ವಿನಂತಿಗಳು',
    requestEquipment: 'ಈ ಯಂತ್ರವನ್ನು ವಿನಂತಿಸಿ',
    sendRequest: 'ವಿನಂತಿ ಕಳುಹಿಸಿ',
    requestSent: 'ನಿಮ್ಮ ಯಂತ್ರದ ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ.',
    accept: 'ಒಪ್ಪಿಕೊಳ್ಳಿ',
    reject: 'ತಿರಸ್ಕರಿಸಿ',
    pending: 'ಬಾಕಿ',
    noEquipment: 'ಯಂತ್ರಗಳ ಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ.',
    noEquipmentRequests: 'ಇನ್ನೂ ಯಂತ್ರದ ವಿನಂತಿಗಳಿಲ್ಲ.',
    workLocation: 'ಕೆಲಸದ ಸ್ಥಳ',
    requestMessage: 'ಒದಗಿಸುವವರಿಗೆ ಸಂದೇಶ',
    legalName: 'ಪೂರ್ಣ ಹೆಸರು',
    mobile: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    email: 'ಇಮೇಲ್ ವಿಳಾಸ',
    password: 'ಗುಪ್ತಪದ',
    confirmPassword: 'ಗುಪ್ತಪದ ದೃಢೀಕರಿಸಿ',
    village: 'ಗ್ರಾಮ / ಊರು',
    district: 'ಜಿಲ್ಲೆ',
    state: 'ರಾಜ್ಯ',
    terms: 'FarmConnect AI ಸೇವಾ ನಿಯಮಗಳು ಮತ್ತು ಗೌಪ್ಯತಾ ನೀತಿಯನ್ನು ಒಪ್ಪುತ್ತೇನೆ.',
    registerFarmer: 'ರೈತರಾಗಿ ನೋಂದಣಿ',
    registerWorker: 'ಕಾರ್ಮಿಕರಾಗಿ ನೋಂದಣಿ',
    registerProvider: 'ಯಂತ್ರ ಒದಗಿಸುವವರಾಗಿ ನೋಂದಣಿ',
    errorWorkCategory: 'ಕನಿಷ್ಠ ಒಂದು ಕೃಷಿ ಕೆಲಸವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    errorExpectedWage: 'ಶೂನ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ದಿನದ ಕೂಲಿಯನ್ನು ನಮೂದಿಸಿ.',
    creatingAccount: 'ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ…',
    assistedButton: 'ನೋಂದಣಿಗೆ ಸಹಾಯ ಬೇಕು',
    assistedTitle: 'ಸಹಾಯದೊಂದಿಗೆ ಕಾರ್ಮಿಕರ ನೋಂದಣಿ',
    assistedHelp: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ. ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ಮಾತನಾಡಿ ಅಥವಾ ನಂಬಿಕೆಯ ಸಹಾಯಕರೊಂದಿಗೆ ಬರೆಯಿರಿ. ಗುಪ್ತಪದವನ್ನು ಖಾಸಗಿಯಾಗಿ ನಮೂದಿಸಿ; ಹೇಳಬೇಡಿ.',
    standardForm: 'ಸಾಮಾನ್ಯ ನೋಂದಣಿಗೆ ಹಿಂತಿರುಗಿ',
    voiceInstructions: 'ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ. ಮುಂದುವರಿಯುವ ಮೊದಲು ಪದಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    speak: 'ಮಾತನಾಡಿ',
    listening: 'ಕೇಳಲಾಗುತ್ತಿದೆ…',
    stopListening: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    voiceNotSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ನಮೂದು ಲಭ್ಯವಿಲ್ಲ. ನೀವು ಟೈಪ್ ಮಾಡಬಹುದು.',
    voiceDenied: 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceError: 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceNoMicrophone: 'ಮೈಕ್ರೊಫೋನ್ ಕಂಡುಬಂದಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceMicrophoneUnavailable: 'ಮೈಕ್ರೊಫೋನ್ ಬಳಕೆಯಲ್ಲಿದೆ ಅಥವಾ ಲಭ್ಯವಿಲ್ಲ. ಇತರ ಆ್ಯಪ್‌ಗಳನ್ನು ಮುಚ್ಚಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voicePermissionUnavailable: 'ಈ ಪುಟ HTTP ನೆಟ್‌ವರ್ಕ್ ವಿಳಾಸವನ್ನು ಬಳಸುತ್ತಿದೆ, ಆದ್ದರಿಂದ ಬ್ರೌಸರ್ ಮೈಕ್ರೊಫೋನ್ ಪ್ರವೇಶವನ್ನು ನಿರ್ಬಂಧಿಸಿದೆ. HTTPS ಮೂಲಕ (ಅಥವಾ ಇದೇ ಸಾಧನದಲ್ಲಿ localhost ಮೂಲಕ) ತೆರೆಯಿರಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceNoSpeech: 'ಮಾತು ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಹತ್ತಿರ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceNetwork: 'ಧ್ವನಿ ಸೇವೆಗೆ ಸಂಪರ್ಕಿಸಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceServiceUnavailable: 'ಬ್ರೌಸರ್ ಧ್ವನಿ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    voiceLanguageUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಈ ಭಾಷೆಯ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಬೇರೆ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    registrationSuccess: 'ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    errorName: 'ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    errorEmail: 'ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.',
    errorMobile: 'ಸರಿಯಾದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
    errorPassword: 'ಗುಪ್ತಪದ ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳಿರಬೇಕು.',
    errorPasswordMatch: 'ಗುಪ್ತಪದಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
    errorVillage: 'ಗ್ರಾಮ ಅಥವಾ ಊರಿನ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    errorDistrict: 'ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    errorTerms: 'ಮುಂದುವರಿಯಲು ನಿಯಮಗಳನ್ನು ಒಪ್ಪಿಕೊಳ್ಳಿ.',
    signInPrompt: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?',
    signIn: 'ಸೈನ್ ಇನ್',
    jobSearch: 'ಕೆಲಸ ಹುಡುಕಾಟ',
    navHome: 'ಮುಖಪುಟ',
    navDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    navFindJobs: 'ಕೆಲಸ ಹುಡುಕಿ',
    navApplications: 'ನನ್ನ ಅರ್ಜಿಗಳು',
    navBookings: 'ನನ್ನ ಬುಕ್ಕಿಂಗ್‌ಗಳು',
    navProfile: 'ನನ್ನ ವಿವರ',
    navMyJobs: 'ನನ್ನ ಕೆಲಸಗಳು',
    navFindWorkers: 'ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಿ',
    navPostJob: 'ಕೆಲಸ ಪ್ರಕಟಿಸಿ',
    navMore: 'ಇನ್ನಷ್ಟು',
    navRecommended: 'ಶಿಫಾರಸು ಮಾಡಿದ ಕೆಲಸಗಳು',
    navAttendance: 'ಹಾಜರಾತಿ',
    navEarnings: 'ಆದಾಯ',
    navNotifications: 'ಅಧಿಸೂಚನೆಗಳು',
    navSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    navLogout: 'ಲಾಗ್ ಔಟ್',
    availableJobs: 'ಲಭ್ಯವಿರುವ ಕೃಷಿ ಕೆಲಸಗಳು',
    jobsSubtitle: 'ರೈತರು ಪ್ರಕಟಿಸಿದ ಖಾಲಿ ಕೆಲಸಗಳು',
    browseJobs: 'ಎಲ್ಲಾ ಕೆಲಸಗಳನ್ನು ನೋಡಿ',
    loadingJobs: 'ಕೆಲಸಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…',
    noJobs: 'ಈಗ ಕೆಲಸಗಳು ಲಭ್ಯವಿಲ್ಲ',
    noJobsHelp: 'ಹೊಸ ರೈತರ ಕೆಲಸಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. ನಂತರ ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.',
    location: 'ಸ್ಥಳ',
    openings: 'ಬೇಕಾದ ಕಾರ್ಮಿಕರು',
    workDate: 'ಕೆಲಸದ ದಿನಾಂಕ',
    wage: 'ಕೂಲಿ',
    posted: 'ಪ್ರಕಟಿಸಿದ ದಿನ',
    listen: 'ಕೇಳಿ',
    stopReading: 'ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    viewDetails: 'ವಿವರ ನೋಡಿ',
    viewJob: 'ಕೆಲಸ ನೋಡಿ',
    applyNow: 'ಈಗ ಅರ್ಜಿ ಹಾಕಿ',
    applying: 'ಅರ್ಜಿ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…',
    alreadyApplied: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ',
    applicationSuccess: 'ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ರೈತರಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.',
    applicationFailure: 'ಅರ್ಜಿ ಕಳುಹಿಸಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    fieldCondition: 'ಹೊಲದ ಸ್ಥಿತಿ',
    scopeOfWork: 'ಮಾಡಬೇಕಾದ ಕೆಲಸ',
    expectedAge: 'ಅಪೇಕ್ಷಿತ ವಯಸ್ಸು',
    expectedDeliverables: 'ಕೆಲಸದ ಗುರಿ',
    amenities: 'ಊಟ ಮತ್ತು ಸೌಲಭ್ಯಗಳು',
    duration: 'ಅವಧಿ',
    jobDescription: 'ಕೆಲಸದ ವಿವರಗಳು',
    workerDashboard: 'ಕಾರ್ಮಿಕರ ಮುಖಪುಟ',
    myAttendance: 'ನನ್ನ ಹಾಜರಾತಿ',
    myEarnings: 'ನನ್ನ ಆದಾಯ',
    myProfile: 'ನನ್ನ ವಿವರ',
    skillsTitle: 'ನಿಮ್ಮ ಕೃಷಿ ಕೌಶಲ್ಯ ಆಯ್ಕೆಮಾಡಿ',
    skillsHelp: 'ನೀವು ಮಾಡಬಲ್ಲ ಕೆಲಸದ ಚಿತ್ರಗಳನ್ನು ಒತ್ತಿ.',
    skillPaddy: 'ಭತ್ತದ ನಾಟಿ ಕಾರ್ಯ',
    skillTractor: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಉಳುಮೆ',
    skillSugarcane: 'ಕಬ್ಬು ಕಡಿಯುವುದು',
    skillArecanut: 'ಅಡಿಕೆ ಕೊಯ್ಲು',
    skillDrone: 'ಡ್ರೋನ್ ಚಾಲನೆ',
    skillIrrigation: 'ಹನಿ ನೀರಾವರಿ',
    skillCombine: 'ಕಂಬೈನ್ ಹಾರ್ವೆಸ್ಟರ್',
    skillWeeding: 'ಕಳೆ ಕೀಳುವುದು',
    skillCoffee: 'ಕಾಫಿ ಹಣ್ಣು ಕೀಳುವುದು',
    skillCotton: 'ಹತ್ತಿ ಕೀಳುವುದು'
  },
  hi: {
    chooseLanguage: 'भाषा चुनें',
    assistantTitle: 'FarmConnect सहायक',
    assistantSubtitle: 'कृषि सहायता और काम का मिलान',
    assistantGreeting: 'नमस्ते! कृषि कार्य या FarmConnect इस्तेमाल करने के बारे में पूछें।',
    assistantPlaceholder: 'अपना सवाल लिखें...',
    assistantSend: 'भेजें',
    assistantOpen: 'FarmConnect सहायक खोलें',
    assistantClose: 'सहायक बंद करें',
    assistantMinimize: 'सहायक छोटा करें',
    assistantMic: 'अपना सवाल बोलें',
    assistantThinking: 'जवाब तैयार हो रहा है...',
    assistantFallback: 'सामान्य सहायता',
    assistantReadNotifications: 'मेरी सूचनाएँ पढ़ें',
    assistantNoNotifications: 'कोई नई सूचना नहीं है।',
    assistantClearHistory: 'चैट इतिहास मिटाएँ',
    assistantActionPostJob: 'काम पोस्ट करें',
    assistantActionFindJobs: 'कृषि काम खोजें',
    assistantSuggestedWorkers: 'मांड्या में ₹600 दैनिक मजदूरी पर निराई के श्रमिक खोजें',
    assistantSuggestedJobs: 'मेरे लिए कृषि काम खोजें',
    assistantSuggestedHelp: 'FarmConnect मैचिंग कैसे काम करती है?',
    assistantSourceDatabase: 'डेटाबेस परिणाम',
    assistantSourceFallback: 'बुनियादी सहायता',
    assistantSourceAI: 'AI जवाब',
    assistantWorkerMatches: 'मेल खाते पंजीकृत श्रमिक',
    assistantJobMatches: 'मेल खाते उपलब्ध काम',
    assistantMatch: 'मैच',
    assistantExperience: 'अनुभव',
    assistantExperienceYears: 'वर्ष',
    assistantAvailability: 'उपलब्धता',
    assistantCrop: 'फसल',
    assistantDate: 'काम की तारीख',
    assistantLocation: 'स्थान',
    assistantError: 'सहायक जवाब नहीं दे सका। कृपया फिर कोशिश करें।',
    languageSelectionTitle: 'अपनी भाषा चुनें',
    languageSelectionHelp: 'पंजीकरण के लिए आगे बढ़ने हेतु भाषा चुनें।',
    languageContinue: 'पंजीकरण जारी रखें',
    languageSaveFailed: 'इस डिवाइस पर भाषा बदल गई, लेकिन खाते में सहेजी नहीं जा सकी।',
    registrationTitle: 'कृषि कार्य नेटवर्क से जुड़ें',
    registrationSubtitle: 'कृषि काम खोजने या देने के लिए खाता बनाएँ।',
    accountType: 'खाते का प्रकार चुनें',
    farmer: 'किसान / भूमि मालिक',
    worker: 'कृषि मजदूर',
    farmerHelp: 'मजदूर और मशीनें रखें',
    workerHelp: 'पास का खेत का काम खोजें',
    equipmentProvider: 'मशीनरी / उपकरण प्रदाता',
    equipmentProviderHelp: 'मशीनरी और कृषि सेवाएँ दें',
    equipmentMarketplace: 'कृषि मशीनरी और सेवाएँ',
    equipmentSubtitle: 'प्रदाताओं को देखें और जरूरी मशीनरी माँगें।',
    equipmentSaved: 'मशीनरी सूची सहेजी गई।',
    saveEquipment: 'मशीनरी सहेजें',
    saving: 'सहेजा जा रहा है…',
    loading: 'लोड हो रहा है…',
    available: 'उपलब्ध',
    notAvailable: 'उपलब्ध नहीं',
    markAvailable: 'उपलब्ध करें',
    markUnavailable: 'अनुपलब्ध करें',
    requestAccepted: 'मशीनरी अनुरोध स्वीकार किया गया।',
    requestRejected: 'मशीनरी अनुरोध अस्वीकार किया गया।',
    startTime: 'शुरू होने का समय',
    workDuration: 'काम की अवधि',
    durationExample: 'उदाहरण: 4 घंटे',
    sending: 'भेजा जा रहा है…',
    cancel: 'रद्द करें',
    providerBusinessName: 'व्यवसाय या प्रदाता का नाम',
    errorProviderBusinessName: 'व्यवसाय या प्रदाता का नाम दर्ज करें।',
    errorAvailabilityDays: 'कम से कम एक उपलब्ध दिन चुनें।',
    workCategories: 'आप कौन से कृषि काम कर सकते हैं',
    selectMultipleActivities: 'सभी उपयुक्त काम चुनें',
    expectedWage: 'अपेक्षित दैनिक मजदूरी (₹)',
    availabilityDays: 'आप किन दिनों उपलब्ध हैं',
    activityPloughing: 'जुताई',
    activitySowing: 'बुवाई',
    activityTransplanting: 'रोपाई',
    activityWeeding: 'निराई',
    activitySpraying: 'छिड़काव',
    activityIrrigation: 'सिंचाई',
    activityHarvesting: 'कटाई',
    activityPostHarvest: 'कटाई के बाद प्रसंस्करण',
    dayMonday: 'सोमवार',
    dayTuesday: 'मंगलवार',
    dayWednesday: 'बुधवार',
    dayThursday: 'गुरुवार',
    dayFriday: 'शुक्रवार',
    daySaturday: 'शनिवार',
    daySunday: 'रविवार',
    navEquipment: 'मशीनरी खोजें',
    equipmentDashboard: 'मशीनरी प्रदाता डैशबोर्ड',
    equipmentListings: 'मेरी मशीनरी',
    addEquipment: 'मशीनरी जोड़ें',
    equipmentName: 'मशीन का नाम',
    equipmentType: 'मशीन का प्रकार',
    equipmentModel: 'कंपनी और मॉडल',
    equipmentCharge: 'सेवा शुल्क',
    chargeUnit: 'शुल्क प्रति',
    perHour: 'घंटा',
    perDay: 'दिन',
    perJob: 'काम',
    equipmentDescription: 'विवरण',
    equipmentAvailability: 'उपलब्धता',
    bookingRequests: 'मशीनरी अनुरोध',
    requestEquipment: 'यह मशीन माँगें',
    sendRequest: 'अनुरोध भेजें',
    requestSent: 'आपका मशीनरी अनुरोध भेज दिया गया है।',
    accept: 'स्वीकार करें',
    reject: 'अस्वीकार करें',
    pending: 'लंबित',
    noEquipment: 'कोई मशीनरी सूची उपलब्ध नहीं है।',
    noEquipmentRequests: 'अभी कोई मशीनरी अनुरोध नहीं है।',
    workLocation: 'काम का स्थान',
    requestMessage: 'प्रदाता के लिए संदेश',
    legalName: 'पूरा नाम',
    mobile: 'मोबाइल नंबर',
    email: 'ईमेल पता',
    password: 'पासवर्ड',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    village: 'गाँव / शहर',
    district: 'जिला',
    state: 'राज्य',
    terms: 'मैं FarmConnect AI की सेवा शर्तें और गोपनीयता नीति स्वीकार करता/करती हूँ।',
    registerFarmer: 'किसान के रूप में पंजीकरण',
    registerWorker: 'मजदूर के रूप में पंजीकरण',
    registerProvider: 'मशीनरी प्रदाता के रूप में पंजीकरण',
    errorWorkCategory: 'कम से कम एक कृषि काम चुनें।',
    errorExpectedWage: 'शून्य से अधिक दैनिक मजदूरी दर्ज करें।',
    creatingAccount: 'खाता बनाया जा रहा है…',
    assistedButton: 'पंजीकरण में मदद चाहिए',
    assistedTitle: 'सहायता के साथ मजदूर पंजीकरण',
    assistedHelp: 'भाषा चुनें। माइक्रोफ़ोन दबाकर बोलें या किसी भरोसेमंद सहायक से लिखवाएँ। पासवर्ड निजी रूप से दर्ज करें, बोलें नहीं।',
    standardForm: 'सामान्य पंजीकरण पर जाएँ',
    voiceInstructions: 'माइक्रोफ़ोन दबाकर साफ़ बोलें। आगे बढ़ने से पहले शब्द जाँच लें।',
    speak: 'बोलें',
    listening: 'सुन रहा है…',
    stopListening: 'सुनना बंद करें',
    voiceNotSupported: 'इस ब्राउज़र में आवाज़ से लिखना उपलब्ध नहीं है। आप टाइप कर सकते हैं।',
    voiceDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। अनुमति दें या टाइप करें।',
    voiceError: 'आवाज़ समझ नहीं आई। फिर कोशिश करें या टाइप करें।',
    voiceNoMicrophone: 'माइक्रोफ़ोन नहीं मिला। माइक्रोफ़ोन जोड़ें या टाइप करें।',
    voiceMicrophoneUnavailable: 'माइक्रोफ़ोन व्यस्त या अनुपलब्ध है। दूसरी ऐप बंद करके फिर कोशिश करें या टाइप करें।',
    voicePermissionUnavailable: 'माइक्रोफ़ोन के लिए सुरक्षित पेज (HTTPS या localhost) चाहिए। सुरक्षित पेज खोलें या टाइप करें।',
    voiceNoSpeech: 'कोई आवाज़ नहीं मिली। माइक्रोफ़ोन के पास साफ़ बोलें या टाइप करें।',
    voiceNetwork: 'आवाज़ पहचान सेवा से संपर्क नहीं हो पाया। इंटरनेट जाँचें और फिर कोशिश करें या टाइप करें।',
    voiceServiceUnavailable: 'ब्राउज़र की आवाज़ सेवा उपलब्ध नहीं है। बाद में फिर कोशिश करें या टाइप करें।',
    voiceLanguageUnsupported: 'इस ब्राउज़र में इस भाषा की आवाज़ पहचान उपलब्ध नहीं है। दूसरी भाषा चुनें या टाइप करें।',
    registrationSuccess: 'पंजीकरण सफल हुआ। कृपया साइन इन करें।',
    errorName: 'अपना पूरा नाम लिखें।',
    errorEmail: 'सही ईमेल पता लिखें।',
    errorMobile: 'सही मोबाइल नंबर लिखें।',
    errorPassword: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    errorPasswordMatch: 'दोनों पासवर्ड मेल नहीं खाते।',
    errorVillage: 'गाँव या शहर का नाम लिखें।',
    errorDistrict: 'जिला चुनें।',
    errorTerms: 'आगे बढ़ने के लिए शर्तें स्वीकार करें।',
    signInPrompt: 'पहले से खाता है?',
    signIn: 'साइन इन',
    jobSearch: 'काम खोजें',
    navHome: 'होम',
    navDashboard: 'डैशबोर्ड',
    navFindJobs: 'काम खोजें',
    navApplications: 'मेरे आवेदन',
    navBookings: 'मेरी बुकिंग',
    navProfile: 'मेरी प्रोफ़ाइल',
    navMyJobs: 'मेरे काम',
    navFindWorkers: 'मजदूर खोजें',
    navPostJob: 'काम पोस्ट करें',
    navMore: 'और',
    navRecommended: 'सुझाए गए काम',
    navAttendance: 'हाज़िरी',
    navEarnings: 'कमाई',
    navNotifications: 'सूचनाएँ',
    navSettings: 'सेटिंग्स',
    navLogout: 'लॉग आउट',
    availableJobs: 'खेत के उपलब्ध काम',
    jobsSubtitle: 'किसानों द्वारा पोस्ट किए गए खुले काम',
    browseJobs: 'सभी काम देखें',
    loadingJobs: 'काम लोड हो रहे हैं…',
    noJobs: 'अभी कोई खुला काम नहीं है',
    noJobsHelp: 'किसानों के नए काम यहाँ दिखेंगे। बाद में फिर देखें।',
    location: 'स्थान',
    openings: 'मजदूर चाहिए',
    workDate: 'काम की तारीख',
    wage: 'मजदूरी',
    posted: 'पोस्ट किया',
    listen: 'सुनें',
    stopReading: 'पढ़ना रोकें',
    viewDetails: 'विवरण देखें',
    viewJob: 'काम देखें',
    applyNow: 'अभी आवेदन करें',
    applying: 'आवेदन भेज रहे हैं…',
    alreadyApplied: 'आवेदन हो गया',
    applicationSuccess: 'आपका आवेदन किसान को भेज दिया गया है।',
    applicationFailure: 'आवेदन नहीं भेजा जा सका। फिर कोशिश करें।',
    fieldCondition: 'खेत की स्थिति',
    scopeOfWork: 'काम का विवरण',
    expectedAge: 'अपेक्षित आयु',
    expectedDeliverables: 'काम का लक्ष्य',
    amenities: 'भोजन और सुविधाएँ',
    duration: 'अवधि',
    jobDescription: 'काम का विवरण',
    workerDashboard: 'मजदूर होम',
    myAttendance: 'मेरी हाज़िरी',
    myEarnings: 'मेरी कमाई',
    myProfile: 'मेरी प्रोफ़ाइल',
    skillsTitle: 'अपने कृषि कौशल चुनें',
    skillsHelp: 'जिस काम को आप कर सकते हैं, उसकी तस्वीर दबाएँ।',
    skillPaddy: 'धान की रोपाई',
    skillTractor: 'ट्रैक्टर से जुताई',
    skillSugarcane: 'गन्ना कटाई',
    skillArecanut: 'सुपारी तोड़ना',
    skillDrone: 'ड्रोन चलाना',
    skillIrrigation: 'ड्रिप सिंचाई',
    skillCombine: 'कंबाइन हार्वेस्टर',
    skillWeeding: 'खरपतवार निकालना',
    skillCoffee: 'कॉफी फल चुनना',
    skillCotton: 'कपास चुनना'
  },
  te: {
    chooseLanguage: 'భాషను ఎంచుకోండి',
    assistantTitle: 'FarmConnect సహాయకుడు',
    assistantSubtitle: 'వ్యవసాయ సహాయం మరియు పని సరిపోలిక',
    assistantGreeting: 'నమస్కారం! వ్యవసాయ పని లేదా FarmConnect వాడకం గురించి అడగండి.',
    assistantPlaceholder: 'మీ ప్రశ్నను టైప్ చేయండి...',
    assistantSend: 'పంపండి',
    assistantOpen: 'FarmConnect సహాయకుడిని తెరవండి',
    assistantClose: 'సహాయకుడిని మూసివేయండి',
    assistantMinimize: 'సహాయకుడిని చిన్నదిగా చేయండి',
    assistantMic: 'మీ ప్రశ్నను చెప్పండి',
    assistantThinking: 'సమాధానం సిద్ధమవుతోంది...',
    assistantFallback: 'ప్రాథమిక సహాయం',
    assistantReadNotifications: 'నా నోటిఫికేషన్లు చదవండి',
    assistantNoNotifications: 'చదవని నోటిఫికేషన్లు లేవు.',
    assistantClearHistory: 'చాట్ చరిత్రను తొలగించండి',
    assistantActionPostJob: 'పని పోస్టింగ్ తెరవండి',
    assistantActionFindJobs: 'వ్యవసాయ పనులు వెతకండి',
    assistantSuggestedWorkers: 'మండ్యలో ₹600 రోజువారీ వేతనానికి కలుపు పనివారిని వెతకండి',
    assistantSuggestedJobs: 'నాకు వ్యవసాయ పనులు వెతకండి',
    assistantSuggestedHelp: 'FarmConnect మ్యాచింగ్ ఎలా పనిచేస్తుంది?',
    assistantSourceDatabase: 'డేటాబేస్ ఫలితాలు',
    assistantSourceFallback: 'ప్రాథమిక సహాయం',
    assistantSourceAI: 'AI సమాధానం',
    assistantWorkerMatches: 'సరిపోలిన నమోదైన కార్మికులు',
    assistantJobMatches: 'సరిపోలిన అందుబాటులో ఉన్న పనులు',
    assistantMatch: 'సరిపోలిక',
    assistantExperience: 'అనుభవం',
    assistantExperienceYears: 'సంవత్సరాలు',
    assistantAvailability: 'లభ్యత',
    assistantCrop: 'పంట',
    assistantDate: 'పని తేదీ',
    assistantLocation: 'ప్రదేశం',
    assistantError: 'సహాయకుడు సమాధానం ఇవ్వలేకపోయాడు. మళ్లీ ప్రయత్నించండి.',
    languageSelectionTitle: 'మీ భాషను ఎంచుకోండి',
    languageSelectionHelp: 'నమోదుకు కొనసాగడానికి భాషను ఎంచుకోండి.',
    languageContinue: 'నమోదుకు కొనసాగండి',
    languageSaveFailed: 'ఈ పరికరంలో భాష మారింది, కానీ మీ ఖాతాలో సేవ్ కాలేదు.',
    registrationTitle: 'వ్యవసాయ పని నెట్‌వర్క్‌లో చేరండి',
    registrationSubtitle: 'వ్యవసాయ పని వెతకడానికి లేదా ఇవ్వడానికి ఖాతా సృష్టించండి.',
    accountType: 'ఖాతా రకాన్ని ఎంచుకోండి',
    farmer: 'రైతు / భూ యజమాని',
    worker: 'వ్యవసాయ కూలీ',
    farmerHelp: 'కూలీలు, యంత్రాలను నియమించండి',
    workerHelp: 'దగ్గరలోని వ్యవసాయ పని వెతకండి',
    equipmentProvider: 'యంత్ర పరికరాల ప్రదాత',
    equipmentProviderHelp: 'యంత్రాలు మరియు వ్యవసాయ సేవలు అందించండి',
    equipmentMarketplace: 'వ్యవసాయ యంత్రాలు మరియు సేవలు',
    equipmentSubtitle: 'ప్రదాతలను చూసి అవసరమైన యంత్రాన్ని అభ్యర్థించండి.',
    equipmentSaved: 'యంత్ర జాబితా సేవ్ చేయబడింది.',
    saveEquipment: 'యంత్రాన్ని సేవ్ చేయండి',
    saving: 'సేవ్ అవుతోంది…',
    loading: 'లోడ్ అవుతోంది…',
    available: 'అందుబాటులో ఉంది',
    notAvailable: 'అందుబాటులో లేదు',
    markAvailable: 'అందుబాటులో ఉన్నట్లు గుర్తించండి',
    markUnavailable: 'అందుబాటులో లేనట్లు గుర్తించండి',
    requestAccepted: 'యంత్ర అభ్యర్థన అంగీకరించబడింది.',
    requestRejected: 'యంత్ర అభ్యర్థన తిరస్కరించబడింది.',
    startTime: 'ప్రారంభ సమయం',
    workDuration: 'పని వ్యవధి',
    durationExample: 'ఉదా. 4 గంటలు',
    sending: 'పంపుతోంది…',
    cancel: 'రద్దు చేయండి',
    providerBusinessName: 'వ్యాపారం లేదా ప్రదాత పేరు',
    errorProviderBusinessName: 'వ్యాపారం లేదా ప్రదాత పేరును నమోదు చేయండి.',
    errorAvailabilityDays: 'మీరు అందుబాటులో ఉండే కనీసం ఒక రోజును ఎంచుకోండి.',
    workCategories: 'మీరు చేయగల వ్యవసాయ పనులు',
    selectMultipleActivities: 'మీకు సరిపోయే పనులన్నీ ఎంచుకోండి',
    expectedWage: 'మీరు ఆశించే రోజువారీ వేతనం (₹)',
    availabilityDays: 'మీరు అందుబాటులో ఉండే రోజులు',
    activityPloughing: 'దున్నడం',
    activitySowing: 'విత్తడం',
    activityTransplanting: 'నాటడం',
    activityWeeding: 'కలుపు తీయడం',
    activitySpraying: 'పిచికారీ',
    activityIrrigation: 'నీటిపారుదల',
    activityHarvesting: 'కోత',
    activityPostHarvest: 'కోత తర్వాత ప్రాసెసింగ్',
    dayMonday: 'సోమవారం',
    dayTuesday: 'మంగళవారం',
    dayWednesday: 'బుధవారం',
    dayThursday: 'గురువారం',
    dayFriday: 'శుక్రవారం',
    daySaturday: 'శనివారం',
    daySunday: 'ఆదివారం',
    navEquipment: 'యంత్రాలు వెతకండి',
    equipmentDashboard: 'యంత్ర ప్రదాత డ్యాష్‌బోర్డ్',
    equipmentListings: 'నా యంత్రాలు',
    addEquipment: 'యంత్రాన్ని జోడించండి',
    equipmentName: 'యంత్రం పేరు',
    equipmentType: 'యంత్రం రకం',
    equipmentModel: 'తయారీదారు మరియు మోడల్',
    equipmentCharge: 'సేవా ఛార్జీ',
    chargeUnit: 'ఛార్జీ ప్రతి',
    perHour: 'గంట',
    perDay: 'రోజు',
    perJob: 'పని',
    equipmentDescription: 'వివరణ',
    equipmentAvailability: 'లభ్యత',
    bookingRequests: 'యంత్ర అభ్యర్థనలు',
    requestEquipment: 'ఈ యంత్రాన్ని అభ్యర్థించండి',
    sendRequest: 'అభ్యర్థన పంపండి',
    requestSent: 'మీ యంత్ర అభ్యర్థన పంపబడింది.',
    accept: 'అంగీకరించండి',
    reject: 'తిరస్కరించండి',
    pending: 'పెండింగ్',
    noEquipment: 'యంత్ర జాబితాలు అందుబాటులో లేవు.',
    noEquipmentRequests: 'ఇంకా యంత్ర అభ్యర్థనలు లేవు.',
    workLocation: 'పని ప్రదేశం',
    requestMessage: 'ప్రదాతకు సందేశం',
    legalName: 'పూర్తి పేరు',
    mobile: 'మొబైల్ నంబర్',
    email: 'ఇమెయిల్ చిరునామా',
    password: 'పాస్‌వర్డ్',
    confirmPassword: 'పాస్‌వర్డ్ నిర్ధారించండి',
    village: 'గ్రామం / పట్టణం',
    district: 'జిల్లా',
    state: 'రాష్ట్రం',
    terms: 'FarmConnect AI సేవా నిబంధనలు మరియు గోప్యతా విధానాన్ని అంగీకరిస్తున్నాను.',
    registerFarmer: 'రైతుగా నమోదు',
    registerWorker: 'కూలీగా నమోదు',
    registerProvider: 'యంత్ర ప్రదాతగా నమోదు',
    errorWorkCategory: 'కనీసం ఒక వ్యవసాయ పనిని ఎంచుకోండి.',
    errorExpectedWage: 'సున్నా కంటే ఎక్కువ రోజువారీ వేతనం నమోదు చేయండి.',
    creatingAccount: 'ఖాతా సృష్టిస్తోంది…',
    assistedButton: 'నమోదుకు సహాయం కావాలి',
    assistedTitle: 'సహాయంతో కూలీ నమోదు',
    assistedHelp: 'భాషను ఎంచుకోండి. మైక్రోఫోన్ నొక్కి మాట్లాడండి లేదా నమ్మకమైన సహాయకుడితో టైప్ చేయండి. పాస్‌వర్డ్‌ను ప్రైవేట్‌గా నమోదు చేయండి; మాట్లాడవద్దు.',
    standardForm: 'సాధారణ నమోదుకు వెళ్లండి',
    voiceInstructions: 'మైక్రోఫోన్ నొక్కి స్పష్టంగా మాట్లాడండి. కొనసాగించే ముందు పదాలను తనిఖీ చేయండి.',
    speak: 'మాట్లాడండి',
    listening: 'వింటోంది…',
    stopListening: 'వినడం ఆపండి',
    voiceNotSupported: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ లేదు. మీరు టైప్ చేయవచ్చు.',
    voiceDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. అనుమతించండి లేదా టైప్ చేయండి.',
    voiceError: 'వినలేకపోయాం. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    voiceNoMicrophone: 'మైక్రోఫోన్ కనబడలేదు. మైక్రోఫోన్‌ను కనెక్ట్ చేయండి లేదా టైప్ చేయండి.',
    voiceMicrophoneUnavailable: 'మైక్రోఫోన్ బిజీగా ఉంది లేదా అందుబాటులో లేదు. ఇతర యాప్‌లను మూసి మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    voicePermissionUnavailable: 'మైక్రోఫోన్‌కు సురక్షిత పేజీ (HTTPS లేదా localhost) అవసరం. సురక్షితంగా తెరవండి లేదా టైప్ చేయండి.',
    voiceNoSpeech: 'మాట వినిపించలేదు. మైక్రోఫోన్ దగ్గర స్పష్టంగా మాట్లాడండి లేదా టైప్ చేయండి.',
    voiceNetwork: 'వాయిస్ సేవను చేరుకోలేకపోయాం. ఇంటర్నెట్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    voiceServiceUnavailable: 'బ్రౌజర్ వాయిస్ సేవ అందుబాటులో లేదు. తర్వాత మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    voiceLanguageUnsupported: 'ఈ బ్రౌజర్‌లో ఈ భాషకు వాయిస్ గుర్తింపు లేదు. మరో భాషను ఎంచుకోండి లేదా టైప్ చేయండి.',
    registrationSuccess: 'నమోదు విజయవంతమైంది. దయచేసి సైన్ ఇన్ చేయండి.',
    errorName: 'మీ పూర్తి పేరు నమోదు చేయండి.',
    errorEmail: 'సరైన ఇమెయిల్ చిరునామా నమోదు చేయండి.',
    errorMobile: 'సరైన మొబైల్ నంబర్ నమోదు చేయండి.',
    errorPassword: 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి.',
    errorPasswordMatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు.',
    errorVillage: 'మీ గ్రామం లేదా పట్టణం నమోదు చేయండి.',
    errorDistrict: 'జిల్లాను ఎంచుకోండి.',
    errorTerms: 'కొనసాగడానికి నిబంధనలను అంగీకరించండి.',
    signInPrompt: 'ఇప్పటికే ఖాతా ఉందా?',
    signIn: 'సైన్ ఇన్',
    jobSearch: 'పని వెతకండి',
    navHome: 'హోమ్',
    navDashboard: 'డాష్‌బోర్డ్',
    navFindJobs: 'పని వెతకండి',
    navApplications: 'నా దరఖాస్తులు',
    navBookings: 'నా బుకింగ్‌లు',
    navProfile: 'నా వివరాలు',
    navMyJobs: 'నా పనులు',
    navFindWorkers: 'కూలీలను వెతకండి',
    navPostJob: 'పని ప్రకటించండి',
    navMore: 'మరిన్ని',
    navRecommended: 'సిఫార్సు చేసిన పనులు',
    navAttendance: 'హాజరు',
    navEarnings: 'సంపాదన',
    navNotifications: 'నోటిఫికేషన్లు',
    navSettings: 'సెట్టింగ్‌లు',
    navLogout: 'లాగ్ అవుట్',
    availableJobs: 'అందుబాటులో ఉన్న వ్యవసాయ పనులు',
    jobsSubtitle: 'రైతులు ప్రకటించిన ఖాళీ పనులు',
    browseJobs: 'అన్ని పనులు చూడండి',
    loadingJobs: 'పనులు లోడ్ అవుతున్నాయి…',
    noJobs: 'ప్రస్తుతం ఖాళీ పనులు లేవు',
    noJobsHelp: 'కొత్త రైతు పనులు ఇక్కడ కనిపిస్తాయి. తర్వాత మళ్లీ చూడండి.',
    location: 'ప్రదేశం',
    openings: 'కూలీలు కావాలి',
    workDate: 'పని తేదీ',
    wage: 'కూలి',
    posted: 'ప్రకటించిన తేదీ',
    listen: 'వినండి',
    stopReading: 'చదవడం ఆపండి',
    viewDetails: 'వివరాలు చూడండి',
    viewJob: 'పని చూడండి',
    applyNow: 'ఇప్పుడే దరఖాస్తు',
    applying: 'దరఖాస్తు పంపుతోంది…',
    alreadyApplied: 'దరఖాస్తు చేశారు',
    applicationSuccess: 'మీ దరఖాస్తు రైతుకు పంపబడింది.',
    applicationFailure: 'దరఖాస్తు పంపలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
    fieldCondition: 'పొలం పరిస్థితి',
    scopeOfWork: 'చేయాల్సిన పని',
    expectedAge: 'అంచనా వయస్సు',
    expectedDeliverables: 'పని లక్ష్యం',
    amenities: 'భోజనం మరియు సౌకర్యాలు',
    duration: 'వ్యవధి',
    jobDescription: 'పని వివరాలు',
    workerDashboard: 'కూలీ హోమ్',
    myAttendance: 'నా హాజరు',
    myEarnings: 'నా సంపాదన',
    myProfile: 'నా వివరాలు',
    skillsTitle: 'మీ వ్యవసాయ నైపుణ్యాలను ఎంచుకోండి',
    skillsHelp: 'మీరు చేయగల పనుల చిత్రాలను నొక్కండి.',
    skillPaddy: 'వరి నాట్లు',
    skillTractor: 'ట్రాక్టర్ దున్నడం',
    skillSugarcane: 'చెరకు కోత',
    skillArecanut: 'అరెకా కాయలు కోత',
    skillDrone: 'డ్రోన్ నడపడం',
    skillIrrigation: 'డ్రిప్ నీటిపారుదల',
    skillCombine: 'కంబైన్ హార్వెస్టర్',
    skillWeeding: 'కలుపు తీయడం',
    skillCoffee: 'కాఫీ పండ్లు ఏరడం',
    skillCotton: 'పత్తి ఏరడం'
  }
};

const AccessibilityContext = createContext(null);

export const AccessibilityProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [languageSaveError, setLanguageSaveError] = useState(false);
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(() => {
    try {
      return Boolean(window.localStorage.getItem('fc_language'));
    } catch {
      return false;
    }
  });
  const [language, setLanguageState] = useState(() => {
    try {
      const savedLanguage = window.localStorage.getItem('fc_language');
      return translations[savedLanguage] ? savedLanguage : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback(async (nextLanguage) => {
    if (!translations[nextLanguage]) return;
    setLanguageSaveError(false);
    setLanguageState(nextLanguage);
    setHasSelectedLanguage(true);
    try {
      window.localStorage.setItem('fc_language', nextLanguage);
    } catch {
      // The selected language still applies for this session if storage is unavailable.
    }
    if (token) {
      try {
        await api.updatePreferredLanguage(nextLanguage);
      } catch (error) {
        console.error('Could not save the selected language to the user profile:', error);
        setLanguageSaveError(true);
      }
    }
  }, [token]);

  useEffect(() => {
    if (!user?.preferred_language || !translations[user.preferred_language]) return;
    setLanguageState(user.preferred_language);
    setHasSelectedLanguage(true);
    try {
      window.localStorage.setItem('fc_language', user.preferred_language);
    } catch {
      // The profile preference remains available for this session.
    }
  }, [user?.id, user?.preferred_language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback((key) => (
    translations[language][key] || translations.en[key] || key
  ), [language]);

  const speak = useCallback((text, speechLanguage = language) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = SUPPORTED_LANGUAGES.find((item) => item.code === speechLanguage)?.speech || 'en-IN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
    return true;
  }, [language]);

  const value = useMemo(() => ({
    language,
    hasSelectedLanguage,
    setLanguage,
    languageSaveError,
    t,
    speak
  }), [language, hasSelectedLanguage, setLanguage, languageSaveError, t, speak]);
  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

export const useSpeechInput = () => {
  const { language, t } = useAccessibility();
  const recognitionRef = useRef(null);
  const restartTimerRef = useRef(null);
  const sessionRef = useRef(0);
  const listeningRef = useRef(false);
  const shouldRestartRef = useRef(false);
  const transcriptRef = useRef('');
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState('');

  const stop = useCallback(() => {
    shouldRestartRef.current = false;
    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    const recognition = recognitionRef.current;
    listeningRef.current = false;
    setListening(false);
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        sessionRef.current += 1;
        recognitionRef.current = null;
        try {
          recognition.abort();
        } catch {
          // Recognition can already be inactive.
        }
      }
    }
  }, []);

  const start = useCallback((onTranscript, recognitionLanguage = language) => {
    setSpeechError('');
    const Recognition = typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

    if (!Recognition) {
      setSpeechError(t('voiceNotSupported'));
      return;
    }

    if (listeningRef.current) return;
    if (recognitionRef.current) {
      const previousRecognition = recognitionRef.current;
      sessionRef.current += 1;
      recognitionRef.current = null;
      try {
        previousRecognition.abort();
      } catch {
        // Recognition can already be inactive.
      }
    }

    if (
      !window.isSecureContext &&
      !['localhost', '127.0.0.1'].includes(window.location.hostname)
    ) {
      setListening(false);
      setSpeechError(t('voicePermissionUnavailable'));
      return;
    }

    const session = ++sessionRef.current;
    shouldRestartRef.current = true;
    transcriptRef.current = '';

    const startRecognition = () => {
      if (sessionRef.current !== session || !shouldRestartRef.current) return;

      let recognition;
      try {
        recognition = new Recognition();
      } catch {
        shouldRestartRef.current = false;
        listeningRef.current = false;
        setListening(false);
        setSpeechError(t('voiceError'));
        return;
      }

      recognitionRef.current = recognition;
      recognition.lang = SUPPORTED_LANGUAGES.find((item) => item.code === recognitionLanguage)?.speech || 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = true;
      recognition.onstart = () => {
        if (sessionRef.current !== session) return;
        listeningRef.current = true;
        setListening(true);
        setSpeechError('');
      };
      recognition.onresult = (event) => {
        if (sessionRef.current !== session) return;
        const newResults = [];
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          if (event.results[index].isFinal) {
            const text = event.results[index][0]?.transcript?.trim();
            if (text) newResults.push(text);
          }
        }
        if (newResults.length) {
          transcriptRef.current = [transcriptRef.current, ...newResults].filter(Boolean).join(' ');
          onTranscript(transcriptRef.current);
          setSpeechError('');
        }
      };
      recognition.onerror = (event) => {
        if (sessionRef.current !== session) return;
        const errors = {
          'not-allowed': 'voiceDenied',
          'service-not-allowed': 'voiceServiceUnavailable',
          'audio-capture': 'voiceNoMicrophone',
          'no-speech': 'voiceNoSpeech',
          network: 'voiceNetwork',
          'language-not-supported': 'voiceLanguageUnsupported'
        };
        if (event.error === 'aborted' && !shouldRestartRef.current) return;
        const errorKey = errors[event.error] || 'voiceError';
        setSpeechError(t(errorKey));
        if (event.error !== 'no-speech') {
          shouldRestartRef.current = false;
          recognitionRef.current = null;
          listeningRef.current = false;
          setListening(false);
        }
      };
      recognition.onend = () => {
        if (sessionRef.current !== session) return;
        recognitionRef.current = null;
        if (!shouldRestartRef.current) {
          listeningRef.current = false;
          setListening(false);
          return;
        }
        restartTimerRef.current = window.setTimeout(() => {
          restartTimerRef.current = null;
          startRecognition();
        }, 250);
      };

      try {
        recognition.start();
        listeningRef.current = true;
        setListening(true);
      } catch (error) {
        shouldRestartRef.current = false;
        recognitionRef.current = null;
        listeningRef.current = false;
        setListening(false);
        setSpeechError(error.name === 'NotAllowedError' ? t('voiceDenied') : t('voiceError'));
      }
    };

    startRecognition();
  }, [language, t]);

  useEffect(() => () => {
    sessionRef.current += 1;
    shouldRestartRef.current = false;
    if (restartTimerRef.current) window.clearTimeout(restartTimerRef.current);
    try {
      recognitionRef.current?.abort();
    } catch {
      // Recognition can already be inactive.
    }
    recognitionRef.current = null;
  }, []);

  return { listening, speechError, start, stop };
};

export default AccessibilityContext;
