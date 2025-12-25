import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableWithoutFeedback } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const AnimatedButton = () => {
    const router = useRouter();

    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const onPressIn = () => {
        scale.value = withSpring(0.85);
    };

    const onPressOut = () => {
        scale.value = withSpring(1);
    };

    return (
        <TouchableWithoutFeedback
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            onPress={() => console.log('Navigate to Profile')}
        >
            <Animated.View style={[styles.button, animatedStyle]}>
                <MaterialCommunityIcons name="account" size={20} color="#FFF" style={styles.icon} />
                <Text style={styles.text}>View Profile</Text>
            </Animated.View>
        </TouchableWithoutFeedback>
    );
};

export default AnimatedButton;

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#4F46E5',
        paddingVertical: Math.max(14, width * 0.03),
        paddingHorizontal: Math.max(28, width * 0.08),
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        alignSelf: 'center',
    },
    icon: {
        marginRight: 8,
    },
    text: {
        color: '#FFF',
        fontSize: Math.max(14, width * 0.04),
        fontWeight: 'bold',
    },
});
