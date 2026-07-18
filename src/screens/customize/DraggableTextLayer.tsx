import React, { forwardRef, useImperativeHandle } from "react";
import { StyleSheet, Text } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue } from "react-native-reanimated";

export interface TextPosition {
  x: number;
  y: number;
}

export interface DraggableTextLayerRef {
  getPosition: () => TextPosition;
}

interface Props {
  value: string;
  color: string;
  fontSize: number;
  initial: TextPosition;
  onPositionChange?: (pos: TextPosition) => void;
}

const DraggableTextLayer = forwardRef<DraggableTextLayerRef, Props>(
  ({ value, color, fontSize, initial, onPositionChange }, ref) => {
    const translateX = useSharedValue(initial.x);
    const translateY = useSharedValue(initial.y);
    const startX = useSharedValue(0);
    const startY = useSharedValue(0);

    function notifyChange() {
      onPositionChange?.({ x: translateX.value, y: translateY.value });
    }

    useImperativeHandle(ref, () => ({
      getPosition: () => ({ x: translateX.value, y: translateY.value }),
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

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    }));

    if (!value) return null;

    return (
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.wrapper, animatedStyle]}>
          <Text style={{ color, fontSize, fontWeight: "700" }}>{value}</Text>
        </Animated.View>
      </GestureDetector>
    );
  }
);

DraggableTextLayer.displayName = "DraggableTextLayer";
export default DraggableTextLayer;

const styles = StyleSheet.create({
  wrapper: { position: "absolute" },
});
