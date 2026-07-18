import React, { useImperativeHandle, forwardRef } from "react";
import { Image, StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from "react-native-reanimated";

export interface PhotoTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface DraggablePhotoLayerRef {
  getTransform: () => PhotoTransform;
}

interface Props {
  uri: string;
  size: number;
  initial: PhotoTransform;
  onTransformChange?: (transform: PhotoTransform) => void;
}

// Photo du client : déplaçable (pan), redimensionnable (pinch) et pivotable
// (rotation), combinés simultanément — équivalent mobile de la manipulation
// libre offerte par l'éditeur canvas (Fabric.js) du site web.
const DraggablePhotoLayer = forwardRef<DraggablePhotoLayerRef, Props>(
  ({ uri, size, initial, onTransformChange }, ref) => {
    const translateX = useSharedValue(initial.x);
    const translateY = useSharedValue(initial.y);
    const scale = useSharedValue(initial.scale);
    const rotation = useSharedValue(initial.rotation);

    const startX = useSharedValue(0);
    const startY = useSharedValue(0);
    const startScale = useSharedValue(1);
    const startRotation = useSharedValue(0);

    function notifyChange() {
      onTransformChange?.({
        x: translateX.value,
        y: translateY.value,
        scale: scale.value,
        rotation: rotation.value,
      });
    }

    useImperativeHandle(ref, () => ({
      getTransform: () => ({
        x: translateX.value,
        y: translateY.value,
        scale: scale.value,
        rotation: rotation.value,
      }),
    }));

    const pan = Gesture.Pan()
      .onStart(() => {
        startX.value = translateX.value;
        startY.value = translateY.value;
      })
      .onUpdate((e) => {
        translateX.value = startX.value + e.translationX;
        translateY.value = startY.value + e.translationY;
      })
      .onEnd(() => runOnJS(notifyChange)());

    const pinch = Gesture.Pinch()
      .onStart(() => {
        startScale.value = scale.value;
      })
      .onUpdate((e) => {
        scale.value = Math.max(0.3, Math.min(3, startScale.value * e.scale));
      })
      .onEnd(() => runOnJS(notifyChange)());

    const rotate = Gesture.Rotation()
      .onStart(() => {
        startRotation.value = rotation.value;
      })
      .onUpdate((e) => {
        rotation.value = startRotation.value + e.rotation;
      })
      .onEnd(() => runOnJS(notifyChange)());

    const composed = Gesture.Simultaneous(pan, pinch, rotate);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
        { rotateZ: `${rotation.value}rad` },
      ],
    }));

    return (
      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.wrapper, animatedStyle]}>
          <Image source={{ uri }} style={{ width: size, height: size }} resizeMode="cover" />
        </Animated.View>
      </GestureDetector>
    );
  }
);

DraggablePhotoLayer.displayName = "DraggablePhotoLayer";
export default DraggablePhotoLayer;

const styles = StyleSheet.create({
  wrapper: { position: "absolute" },
});
