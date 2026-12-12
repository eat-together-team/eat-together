import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular } from '@expo-google-fonts/inter';
import { colorTokens } from '../../../theme/colorTokens';
import { radiusTokens } from '../../../theme/radiusTokens';
import { useTheme } from '../../../rapi_ui_components';
import SmallAppBar from '../../../components/SmallAppBar';
import LargeButton from '../../../components/LargeButton';
import ProgressBar from '../../../components/ProgressBar';
import CreateAccountProfile from './CreateAccountProfile';
import CreateAccountInterests from './CreateAccountInterests';
import CreateAccountCredentials from './CreateAccountCredentials';

const TOTAL_STEPS = 3;

export default function CreateAccountFlow({
  navigation,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  birthYear,
  setBirthYear,
  pronouns,
  setPronouns,
  image,
  setImage,
  bio,
  setBio,
  foodTags,
  setFoodTags,
  hobbyTags,
  setHobbyTags,
  schoolTags,
  setSchoolTags,
  email,
  setEmail,
  campus,
  setCampus,
  password,
  setPassword,
  createUser,
  loading = false,
  username,
  setUsername,
  usernames,
}) {
  const [currentStep, setCurrentStep] = useState(1);
  // errors that can only be validated on submit
  const [submitError, setSubmitError] = useState([]);
  // whether next has been pressed
  // so the app doesn't distract the user with errors before they even start
  const [attemptedSubmission, setAttemptedSubmission] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToToS, setAgreedToToS] = useState(false);
  const { theme } = useTheme();
  const colors = colorTokens[theme];
  const insets = useSafeAreaInsets();
  const [fontsLoaded] = useFonts({ Inter_400Regular });
  const contentOpacity = useRef(new Animated.Value(1)).current;

  const fontRegular = fontsLoaded
    ? 'Inter_400Regular'
    : Platform.OS === 'ios' ? 'AppleSDGothicNeo-Regular' : 'sans-serif';

  useEffect(() => {
    contentOpacity.setValue(0);
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  // Find errors that predicted solely by user input
  const validationErrors = () => {
    let foundErrors = []
    if (currentStep === 1) {
      if (!firstName.trim() || !lastName.trim()) {
        foundErrors.push('You must add your name for your profile');
      }
      if (!birthYear) {
        foundErrors.push('You must add your birth year for your profile');
      } else if (!/^\d{4}$/.test(birthYear)) {
        foundErrors.push('The given birth year is not four digits.');
      } else if (birthYear > new Date().getFullYear()) {
        foundErrors.push('The given birth year is in the future.');
      }
      if (!pronouns) {
        foundErrors.push('You must add your pronouns for your profile');
      }
    }
    if (currentStep === 3) {
      const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
      const domain = email.split('@')[1];
      const isValidEmail = emailPattern.test(email) && (domain === 'uw.edu' || domain === 'cs.washington.edu');
      if (!isValidEmail) {
        foundErrors.push('Enter a valid UW email address');
      }
      if (!campus) {
        foundErrors.push('Please select your campus');
      }
      if (!username.trim()) {
        foundErrors.push('Please choose a username');
      }
      if (usernames.includes(username.trim())) {
        foundErrors.push('Username already taken');
      }
      if (password.length < 8) {
        foundErrors.push('Password must be at least 8 characters long');
      }
      if (password !== confirmPassword) {
        foundErrors.push('Passwords do not match');
      }
      if (!agreedToToS) {
        foundErrors.push('You must agree to the Terms of Service to continue');
      }
    }
    return foundErrors;
  };


  const handleNext = async () => {
    setSubmitError([]);
    // at this point, we assume the user is done and so we will check for any mistakes
      setAttemptedSubmission(true);
    if (validationErrors().length > 0) {
      return;
    }

    if (currentStep < TOTAL_STEPS) {
    setAttemptedSubmission(false);
      setCurrentStep(currentStep + 1);
    } else {
      try {
        await createUser();
      } catch (err) {
        setSubmitError([err.message || 'Something went wrong. Please try again.']);
      }
    }
  };

  const handleBack = () => {
    setSubmitError([]);
    setAttemptedSubmission(false);
    if (currentStep === 1) {
      navigation.goBack();
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentErrors = validationErrors();
  const visibleErrors = (attemptedSubmission ? currentErrors : []).concat(submitError);

  // we wait for users to fill the tags rather than error it to them
  const tagsNeedBeFilled = currentStep === 2 && (foodTags.length === 0 || hobbyTags.length === 0 || schoolTags.length === 0);
  const isNextDisabled = (attemptedSubmission && currentErrors.length > 0) || tagsNeedBeFilled;

  const renderContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <CreateAccountProfile
            firstName={firstName}
            setFirstName={setFirstName}
            lastName={lastName}
            setLastName={setLastName}
            birthYear={birthYear}
            setBirthYear={setBirthYear}
            pronouns={pronouns}
            setPronouns={setPronouns}
            image={image}
            setImage={setImage}
            bio={bio}
            setBio={setBio}
            errors={visibleErrors}
          />
        );
      case 2:
        return (
          <CreateAccountInterests
            navigation={navigation}
            foodTags={foodTags}
            setFoodTags={setFoodTags}
            hobbyTags={hobbyTags}
            setHobbyTags={setHobbyTags}
            schoolTags={schoolTags}
            setSchoolTags={setSchoolTags}
          />
        );
      case 3:
        return (
          <CreateAccountCredentials
            email={email}
            setEmail={setEmail}
            campus={campus}
            setCampus={setCampus}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            agreedToToS={agreedToToS}
            setAgreedToToS={setAgreedToToS}
            errors={visibleErrors}
            username={username}
            setUsername={setUsername}
            usernames={usernames}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <SmallAppBar title="Create account" onBack={handleBack} />

      <Animated.View style={[styles.contentContainer, { opacity: contentOpacity }]}>
        {renderContent()}
      </Animated.View>

      {/* Fixed bottom sheet */}
      <View
        style={[
          styles.bottomSheet,
          {
            backgroundColor: colors.background,
            shadowColor: `${colors.onBackground}4D`,
            paddingBottom: insets.bottom + 5,
          },
        ]}
      >
        <ProgressBar progress={currentStep / TOTAL_STEPS} />
        <View style={styles.bottomButtons}>
          <View style={styles.sideButton}>
            <LargeButton outlined color="gray" onPress={handleBack}>
              Back
            </LargeButton>
          </View>
          <Text style={[styles.stepLabel, { color: colors.onBackground, fontFamily: fontRegular }]}>
            {currentStep} of {TOTAL_STEPS}
          </Text>
          <View style={[styles.sideButton, { opacity: isNextDisabled ? 0.4 : 1 }]}>
            <LargeButton onPress={handleNext} disabled={isNextDisabled || loading}>
              {currentStep === TOTAL_STEPS ? (loading ? 'Loading...' : 'Finish') : 'Next'}
            </LargeButton>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
  },
  bottomSheet: {
    paddingHorizontal: 25,
    paddingTop: 25,
    paddingBottom: 5,
    borderTopLeftRadius: radiusTokens.small,
    borderTopRightRadius: radiusTokens.small,
    gap: 25,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 4.15,
    elevation: 8,
  },
  bottomButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  sideButton: {
    flex: 1,
    justifyContent: 'center',
  },
  stepLabel: {
    fontSize: 13,
    flex: 1,
    textAlign: 'center',
  },
});
