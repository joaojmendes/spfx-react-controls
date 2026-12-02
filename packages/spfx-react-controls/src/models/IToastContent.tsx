
import * as React from "react";

export interface IToastContent {
    title: string | React.ReactNode;
    body?: string | React.ReactNode;
    subtitle?: string | React.ReactNode;
    actions?: Array<{
        label: string | React.ReactNode;
        onClick: () => void;
        appearance?: "primary" | "secondary" | "outline" | "subtle" | "transparent";
        disabled?: boolean;
    }>;
    media?: React.ReactNode;
    avatar?: React.ReactNode;
    icon?: React.ReactNode;
    onStatusChange?: (e: Event, data: { status: "queued" | "visible" | "dismissed" }) => void;
}
