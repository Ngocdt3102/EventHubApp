import { Asset } from 'expo-asset';
import { fontFamilies } from '../constants/fontFamilies';

const fonts = [
  ['Feather', require('../../assets/fonts/Feather.ttf')],
  ['AntDesign', require('../../assets/fonts/AntDesign.ttf')],
  [fontFamilies.regular, require('../../assets/fonts/AirbnbCereal_W_Lt.otf')],
  [fontFamilies.medium, require('../../assets/fonts/AirbnbCereal_W_Md.otf')],
  [fontFamilies.semibold, require('../../assets/fonts/AirbnbCereal_W_Bd.otf')],
  [fontFamilies.bold, require('../../assets/fonts/AirbnbCereal_W_XBd.otf')],
] as const;

if (typeof document !== 'undefined') {
  for (const [family, moduleId] of fonts) {
    const { uri } = Asset.fromModule(moduleId);
    document.fonts.add(new FontFace(family, `url(${JSON.stringify(uri)})`));
  }
}
