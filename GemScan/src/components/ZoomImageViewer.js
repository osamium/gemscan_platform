import React, { useRef, useState } from 'react';
import {
    View,
    Image,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
} from 'react-native';
import Modal from 'react-native-modal';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    runOnJS,
} from 'react-native-reanimated';
import { AntDesign, Feather } from '@expo/vector-icons';

const SCREEN = Dimensions.get('window');
const MAX_ZOOM = 7;

export default function ZoomImageViewer({ imageSrc, onClose }) {
    const scale = useSharedValue(1);
    const savedScale = useRef(1);
    const translation = {
        x: useSharedValue(0),
        y: useSharedValue(0),
    };

    const [imageLoaded, setImageLoaded] = useState(false);

    const doubleTapRef = useRef(null);

    const imageStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translation.x.value },
            { translateY: translation.y.value },
            { scale: scale.value },
        ],
    }));

    const pinchGesture = Gesture.Pinch()
        .onUpdate((e) => {
            const next = savedScale.current * e.scale;
            if (next < 1) {
                scale.value = withTiming(1);
                translation.x.value = withTiming(0);
                translation.y.value = withTiming(0);
            } else {
                scale.value = next;
            }
        })
        .onEnd(() => {
            savedScale.current = scale.value;
        });

    const panGesture = Gesture.Pan()
        .onUpdate((e) => {
            if (scale.value <= 1) return;
            translation.x.value += e.changeX;
            translation.y.value += e.changeY;
        });

    const doubleTapGesture = Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
            scale.value = withTiming(1);
            translation.x.value = withTiming(0);
            translation.y.value = withTiming(0);
            savedScale.current = 1;
        });

    const composedGesture = Gesture.Simultaneous(
        doubleTapGesture,
        Gesture.Simultaneous(pinchGesture, panGesture)
    );

    return (
        <Modal isVisible={true} onBackdropPress={onClose} style={styles.modal}>
            <GestureHandlerRootView style={styles.root}>
                <View style={styles.container}>
                    <TouchableOpacity onPress={onClose} style={styles.close}>
                        <AntDesign name="closecircle" size={32} color="#fff" />
                    </TouchableOpacity>

                    <GestureDetector gesture={composedGesture}>
                        <Animated.Image
                            source={{ uri: imageSrc }}
                            style={[styles.image, imageStyle]}
                            resizeMode="contain"
                            onLoad={() => setImageLoaded(true)}
                            onError={() => runOnJS(onClose)()}
                        />
                    </GestureDetector>

                    {imageLoaded && (
                        <View style={styles.controls}>
                            <TouchableOpacity
                                style={styles.control}
                                onPress={() => {
                                    scale.value = withTiming(Math.max(1, scale.value - 0.5));
                                    savedScale.current = Math.max(1, scale.value - 0.5);
                                }}
                            >
                                <Feather name="zoom-out" size={20} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.control}
                                onPress={() => {
                                    scale.value = withTiming(1);
                                    translation.x.value = withTiming(0);
                                    translation.y.value = withTiming(0);
                                    savedScale.current = 1;
                                }}
                            >
                                <Feather name="refresh-ccw" size={20} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.control}
                                onPress={() => {
                                    const next = Math.min(scale.value + 0.5, MAX_ZOOM);
                                    scale.value = withTiming(next);
                                    savedScale.current = next;
                                }}
                            >
                                <Feather name="zoom-in" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </GestureHandlerRootView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modal: {
        margin: 0,
    },
    root: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: '#000000dd',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    image: {
        width: SCREEN.width * 0.9,
        height: SCREEN.height * 0.9,
        borderRadius: 8,
    },
    close: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 10,
    },
    controls: {
        flexDirection: 'row',
        gap: 12,
        position: 'absolute',
        bottom: 40,
        right: 20,
        backgroundColor: '#1f2937',
        padding: 10,
        borderRadius: 20,
    },
    control: {
        padding: 8,
        backgroundColor: '#374151',
        borderRadius: 10,
    },
});
