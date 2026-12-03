import React, { ReactNode, useState } from 'react';

import {
    View,
    TouchableOpacity,
    TextInput,
} from 'react-native';

import {
    Eye,
    EyeSlash,
} from 'iconsax-react-native';

import AntDesign from 'react-native-vector-icons/AntDesign';

import { colors } from '../constants/appColor';

interface Props {
    value: string;
    onChange: (val: string) => void;
    affix?: ReactNode;
    placeholder?: string;
    suffix?: ReactNode;
    isPassword?: boolean;
    allowClear?: boolean;
}

const InputComponent = ({
    value,
    onChange,
    affix,
    placeholder,
    suffix,
    isPassword = false,
    allowClear = false,
}: Props) => {

    const [isShowPass, setIsShowPass] = useState(isPassword);

    return (
        <View>

            {/* Icon bên trái */}
            {affix}

            {/* Ô nhập dữ liệu */}
            <TextInput
                value={value}
                placeholder={placeholder ?? ''}
                onChangeText={(val) => onChange(val)}
                secureTextEntry={isPassword && isShowPass}
            />

            {/* Icon bên phải */}
            {isPassword ? (

                <TouchableOpacity
                    onPress={() => setIsShowPass(!isShowPass)}
                >
                    {isShowPass ? (
                        <EyeSlash
                            size={22}
                            color={colors.gray}
                        />
                    ) : (
                        <Eye
                            size={22}
                            color={colors.gray}
                        />
                    )}
                </TouchableOpacity>

            ) : allowClear && value.length > 0 ? (

                <TouchableOpacity
                    onPress={() => onChange('')}
                >
                    <AntDesign
                        name="close"
                        size={22}
                        color={colors.text}
                    />
                </TouchableOpacity>

            ) : (

                suffix

            )}

        </View>
    );
};

export default InputComponent;