import React from 'react';
import { Image, Pressable, StyleSheet, Animated } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

// Change: Accept props, including 'profilePic'
function ProfileIcon({ onClick, profilePic }) {
    const scale = new Animated.Value(1);

    // Change: The useEffect that loaded from AsyncStorage is no longer needed and has been removed.

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 1.1,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
        }).start();
        if (onClick) onClick();
    };

    return (
        <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
            <Animated.View style={{ transform: [{ scale }] }}>
                {/* Change: Use the 'profilePic' prop directly */}
                {profilePic ? (
                    <Image
                        source={{ uri: profilePic }}
                        style={styles.avatar}
                        resizeMode="cover"
                    />
                ) : (
                    <FontAwesome name="user-circle" size={64} color="#8b5cf6" />
                )}
            </Animated.View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 4,
        borderColor: '#8b5cf6',
    },
});

export default ProfileIcon;