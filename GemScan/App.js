import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomePage from './src/pages/HomePage';
import LoginPage from './src/pages/LoginPage';
import SignupPage from './src/pages/SignupPage';
// import GoogleCallback from './src/pages/GoogleCallback';
// import ForgotPasswordPage from './src/pages/ForgotPasswordPage';
// import UploadImagePage from './src/pages/UploadImagePage';
// import ImageResultPage from './src/pages/ImageResultPage';
// import HistoryPage from './src/pages/HistoryPage';
// import ResetPasswordPage from './src/pages/ResetPasswordPage';
// import SettingsPage from './src/pages/SettingsPage';


const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: { backgroundColor: '#1f2937' },
                    headerTintColor: '#fff',
                    contentStyle: { backgroundColor: '#1f2937' },
                }}
            >
                <Stack.Screen name="Login" component={LoginPage} />
                <Stack.Screen name="Signup" component={SignupPage} />
                {/* <Stack.Screen name="GoogleCallback" component={GoogleCallback} /> */}
                <Stack.Screen name="Home" component={HomePage} />
                {/* <Stack.Screen name="ForgotPassword" component={ForgotPasswordPage} />
                <Stack.Screen name="ResetPassword" component={ResetPasswordPage} />
                <Stack.Screen name="UploadImage" component={UploadImagePage} />
                <Stack.Screen name="ImageResult" component={ImageResultPage} />
                <Stack.Screen name="History" component={HistoryPage} />
                <Stack.Screen name="Settings" component={SettingsPage} /> */}
            </Stack.Navigator>
        </NavigationContainer>
    );
}