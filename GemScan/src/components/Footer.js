import React from 'react';
import { View, Text, Linking, StyleSheet, Pressable } from 'react-native';

function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <View style={styles.footer}>
            <Text style={styles.text}>© {currentYear} CAD Diagnosis. All rights reserved.</Text>

            <Text style={[styles.text, { marginTop: 4 }]}>
                Developed by{' '}
                <Pressable onPress={() => Linking.openURL('https://github.com/usr-osama')}>
                    {({ pressed }) => (
                        <Text style={[styles.link, pressed && styles.linkPressed]}>
                            Osama ALSULAIMAN
                        </Text>
                    )}
                </Pressable>
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        width: '100%',
        paddingVertical: 16,
        backgroundColor: '#1f2937',
        alignItems: 'center',
    },
    text: {
        color: '#9ca3af',
        fontSize: 14,
        textAlign: 'center',
    },
    link: {
        color: '#c084fc',
        textDecorationLine: 'underline',
    },
    linkPressed: {
        color: '#a855f7',
    },
});

export default Footer;
