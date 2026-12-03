import React from 'react';
import {ActivityIndicator, Image, ImageBackground} from 'react-native';
import SpaceComponent from '../components/SpaceComponent';
import {colors} from '../constants/appColor';

const SplashScreen = () => {
  return (
    <ImageBackground
      source={require('../assets/images/splash-img.png')}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      }}
      imageStyle={{flex: 1}}>
      <Image
        source={require('../assets/images/logo.png')}
        style={{
          width: '70%',
          maxWidth: 512,
          aspectRatio: 512 / 123,
          resizeMode: 'contain',
        }}
      />
      <SpaceComponent height={16} />
      <ActivityIndicator color={colors.gray} size={22} />
    </ImageBackground>
  );
};

export default SplashScreen;
