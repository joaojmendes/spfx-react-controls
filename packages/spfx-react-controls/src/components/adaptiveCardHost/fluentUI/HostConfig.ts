import { HostConfig } from 'adaptivecards';
import { Theme, } from '@fluentui/react-components';

export const createHostConfig = (theme: Theme): HostConfig => {
    return new HostConfig({
        fontFamily: theme.fontFamilyBase,
        separator: {
            lineThickness: 1,
            lineColor: theme.colorNeutralStroke2
        },
        containerStyles: {
            default: {
                backgroundColor: theme.colorNeutralBackground1,
                foregroundColors: {
                    default: {
                        default: theme.colorNeutralForeground1,
                        subtle: theme.colorNeutralForeground2
                    },
                    dark: {
                        default: theme.colorNeutralForeground3,
                        subtle: theme.colorNeutralForeground4
                    },
                    light: {
                        default: theme.colorNeutralForeground1,
                        subtle: theme.colorNeutralForeground2
                    },
                    accent: {
                        default: theme.colorBrandForeground1,
                        subtle: theme.colorBrandForeground2
                    },
                    attention: {
                        default: theme.colorPaletteRedBackground3,
                        subtle: theme.colorPaletteRedBackground2
                    },
                    good: {
                        default: theme.colorPaletteGreenBackground3,
                        subtle: theme.colorPaletteGreenBackground2
                    },
                    warning: {
                        default: theme.colorPaletteYellowBackground3,
                        subtle: theme.colorPaletteYellowBackground2
                    }
                }
            },
            emphasis: {
                backgroundColor: theme.colorNeutralBackground3,
                foregroundColors: {
                    default: {
                        default: theme.colorNeutralForeground1,
                        subtle: theme.colorNeutralForeground2
                    },
                    dark: {
                        default: theme.colorNeutralForeground3,
                        subtle: theme.colorNeutralForeground4
                    },
                    light: {
                        default: theme.colorNeutralForeground1,
                        subtle: theme.colorNeutralForeground2
                    },
                    accent: {
                        default: theme.colorBrandForeground1,
                        subtle: theme.colorBrandForeground2
                    },
                    attention: {
                        default: theme.colorPaletteRedBackground3,
                        subtle: theme.colorPaletteRedBackground2
                    },
                    good: {
                        default: theme.colorPaletteGreenBackground3,
                        subtle: theme.colorPaletteGreenBackground2
                    },
                    warning: {
                        default: theme.colorPaletteYellowBackground3,
                        subtle: theme.colorPaletteYellowBackground2
                    }
                }
            }
            // Add other container styles as needed
        },
        inputs: {
            label: {
                requiredInputs: { weight: 'bold' },
                optionalInputs: { weight: 'bold' },
            },
            errorMessage: {
                color: 'attention',
                weight: 'bold'
            }
        },
        actions: {
            buttonSpacing: 10,
            actionAlignment: 'right'
        }
    });
};
