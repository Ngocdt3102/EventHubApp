import React from 'react';
import { Image, StyleSheet } from 'react-native';

export default function AuthBackdrop() {
  return (
    <Image
      accessible={false}
      source={require('../../assets/images/splash-img.png')}
      resizeMode="stretch"
      style={styles.image}
    />
  );
}

const styles = StyleSheet.create({
  image: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
