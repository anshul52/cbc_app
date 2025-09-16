import React from 'react';
import { View, TouchableOpacity, Image, Text, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

// default back icon path you gave
const DEFAULT_BACK = require('../assets/BackBlue.png');

const BackHeader = ({ label, onPress, iconSource = DEFAULT_BACK, underlineWidth = '100%', style }) => {
    // allow numeric or percent width
    const underlineStyle = typeof underlineWidth === 'number' ? { width: underlineWidth } : { width: underlineWidth };

    return (
        <TouchableOpacity style={[styles.container, style]} onPress={onPress}>
            <View style={styles.iconAndLabelWrapper}>
                <TouchableOpacity
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityRole="button"
                    accessibilityLabel={`Back to previous screen`}
                >
                    <Image source={iconSource} style={styles.icon} resizeMode="contain" />
                </TouchableOpacity>
                <View style={styles.textWrapper}>
                    <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">
                        {label}
                    </Text>
                </View>
            </View>
            <View style={[styles.underline, underlineStyle]} />
        </TouchableOpacity>
    );
};

BackHeader.propTypes = {
    label: PropTypes.string.isRequired,
    onPress: PropTypes.func.isRequired,
    iconSource: PropTypes.oneOfType([PropTypes.number, PropTypes.object]),
    underlineWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    style: PropTypes.any,
};

export default BackHeader;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: 3,
        // do NOT set horizontal margin here — parent layout controls page padding
        paddingVertical: 8,         // small vertical breathing room (matches screenshot)
        minHeight: 44,              // comfortable touch area
        // alignSelf: 'flex-start',    // container only as wide as its content
    },
    iconAndLabelWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        marginRight: -5,
        width: 20,                  // tweak to match pixel-perfect design
        height: 20,
        // for png icons that are colored, do NOT set tintColor. If using monochrome you can use tintColor.
    },

    textWrapper: {
        marginLeft: 12,             // spacing between icon and label
        alignItems: 'flex-start',   // underline starts under the label
        justifyContent: 'center',
        flexShrink: 1,              // allows long labels to ellipsize
    },

    label: {
        fontSize: 18,               // matches screenshot scale
        lineHeight: 22,
        fontFamily: 'Satoshi-Bold', // use your app font (replace if needed)
        color: '#0EA5E9',           // blue color similar to screenshot (adjust if you have a brand color)
    },

    underline: {
        flex: 1,
        alignSelf: 'flex-start',
        height: 1,
        width: '100%',
        maxWidth: 220,
        backgroundColor: '#E5E7EB', // subtle gray underline (adjust if needed)
        marginTop: 2,// distance from text to underline (pixel-perfect)
        borderRadius: 1,
    },
});
