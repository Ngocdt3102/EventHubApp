import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AuthNavigator from './src/navigators/AuthNavigator';
import MainNavigator from './src/navigators/MainNavigator';
import { SplashScreen } from './src/screens';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, View } from 'react-native';

import { AuthSession } from './src/auth/AuthSession';
import { finishSocialLogin } from './src/auth/socialLogin';
import { api } from './src/auth/authApi';
import { useAccountData } from './src/data/useAccountData';

const App = () => {
    const [isShowSplash, setIsShowSplash] = useState(true);
    const [accessToken, setAccessToken] = useState<string | null>(null);

    const [socialError, setSocialError] = useState('');
    const account = useAccountData(accessToken);

    const setSession = async (token: string | null, remember = true) => {
        if (token === null || !remember) {
            await AsyncStorage.removeItem('accessToken');
        } else {
            await AsyncStorage.setItem('accessToken', token);
        }
        setAccessToken(token);
        setSocialError('');
        if (token === null && accessToken) void api('logout', {}, accessToken).catch(() => {});
    };

    useEffect(() => {
        const getAccessToken = async () => {
            try {
                try {
                    const social = await finishSocialLogin();
                    if (social) {
                        await setSession(social.accessToken, social.remember);
                        return;
                    }
                } catch (error) {
                    setSocialError(error instanceof Error ? error.message : 'Social sign-in failed.');
                }
                const value = await AsyncStorage.getItem('accessToken');
                setAccessToken(value);
            } catch (error) {
                console.log('Lỗi khi lấy accessToken:', error);
                setAccessToken(null);
            }
        };
        getAccessToken();
        const timer = setTimeout(() => {
            setIsShowSplash(false);
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <AuthSession.Provider value={{ ...account, setSession, socialError }}>
            <StatusBar
                style="dark"
            />
            <View
                style={{ flex: 1 }}
                // Register the web responder while the splash is still visible.
                onStartShouldSetResponder={Platform.OS === 'web' ? () => false : undefined}
            >
                {isShowSplash ? (
                    <SplashScreen />
                ) : (
                    <NavigationContainer>
                        {accessToken ? (
                            <MainNavigator />
                        ) : (
                            <AuthNavigator />
                        )}
                    </NavigationContainer>
                )}
            </View>
        </AuthSession.Provider>
    );
};

export default App;
