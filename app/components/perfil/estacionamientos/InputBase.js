import React from "react";
import { StyleSheet } from "react-native";
import { Input } from "react-native-elements";

export default function InputBase({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "sentences",
  autoFocus = false,
  ...props
}) {
  return (
    <Input
      placeholder={placeholder}
      containerStyle={styles.inputForm}
      onChangeText={onChangeText}
      value={value}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoFocus={autoFocus}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  inputForm: {
    marginBottom: 20,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
});

