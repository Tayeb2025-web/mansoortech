// Original Astra Icons SVG geometry; MIT license and pinned source in ./astra/.
import type { SVGProps } from "react";
export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

export function ArrowDown({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="arrow-down"
      {...props}
    >
      <path
        d="M18 13L12.7071 18.2929C12.3166 18.6834 11.6834 18.6834 11.2929 18.2929L6 13"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 5L12 18"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function ArrowLeft({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="arrow-left"
      {...props}
    >
      <path
        d="M11 18L5.70711 12.7071C5.31658 12.3166 5.31658 11.6834 5.70711 11.2929L11 6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 12L6 12"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function BadgeCheck({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="check-circle"
      {...props}
    >
      <path
        d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 12L10.9976 14.5L15.5 9.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function Check({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="check"
      {...props}
    >
      <path
        d="M5 12L9.99529 17L19 7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function CheckCircle2({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="check-circle"
      {...props}
    >
      <path
        d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 12L10.9976 14.5L15.5 9.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function Eye({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="eye"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3 12C3.00088 11.3371 3.15344 10.6833 3.446 10.0884C5.10138 6.90783 8.41437 4.93765 12 5.00151C15.5856 4.93765 18.8986 6.90783 20.554 10.0884C21.1487 11.2934 21.1487 12.7066 20.554 13.9116C18.8986 17.0922 15.5856 19.0623 12 18.9985C8.41437 19.0623 5.10138 17.0922 3.446 13.9116C3.15344 13.3167 3.00088 12.6629 3 12Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      {children}
    </svg>
  );
}

export function EyeOff({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="eye-slash"
      {...props}
    >
      <path
        d="M16.6743 6.14279C15.2669 5.3797 13.6628 4.9719 12 5.00151C8.41437 4.93765 5.10138 6.90783 3.446 10.0884C3.15344 10.6833 3.00088 11.3371 3 12C3.00088 12.6629 3.15344 13.3167 3.446 13.9116C4.05053 15.0731 4.87614 16.0732 5.85536 16.8718M18.6949 7.61375C19.4348 8.31956 20.0663 9.15147 20.554 10.0884C21.1487 11.2934 21.1487 12.7066 20.554 13.9116C18.8986 17.0922 15.5856 19.0623 12 18.9985C10.6125 19.0232 9.26583 18.7433 8.04024 18.2066M8.04024 18.2066C7.99396 18.1864 7.94785 18.1657 7.90192 18.1447L8.04024 18.2066Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12C9 10.3431 10.3431 9 12 9M14.9181 11.3009C14.9717 11.5252 15 11.7593 15 12C15 13.6569 13.6569 15 12 15C11.6868 15 11.3848 14.952 11.101 14.863"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M13.3537 9.3228C12.8078 9.04675 12.1905 8.9442 11.5847 9.02889C10.9788 9.11359 10.4133 9.38148 9.96401 9.79666C9.51471 10.2118 9.20307 10.7544 9.07088 11.3517C8.93869 11.9491 8.99226 12.5725 9.22442 13.1385"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M19.9731 3L2.88086 19.9663"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function Headphones({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="headset"
      {...props}
    >
      <path
        d="M3 16V9.5C3 5.91015 7.02944 3 12 3C16.9706 3 21 5.91015 21 9.5V16"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M8 14.4727C8 13.3681 7.10457 12.4727 6 12.4727C4.89543 12.4727 4 13.3681 4 14.4727V16.1569C4 17.2614 4.89543 18.1569 6 18.1569C7.10457 18.1569 8 17.2614 8 16.1569V14.4727Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <rect
        x="16"
        y="12.4727"
        width="4"
        height="5.68421"
        rx="2"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M6 18.5V18.8571C6 20.0406 6.95939 21 8.14286 21H11.5C11.7761 21 12 20.7761 12 20.5V18.8571"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function LockKeyhole({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="lock"
      {...props}
    >
      <path
        d="M3 14.625C3 11.5184 5.5184 9 8.625 9H15.375C18.4816 9 21 11.5184 21 14.625V15C21 18.3137 18.3137 21 15 21H9C5.68629 21 3 18.3137 3 15V14.625Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M8 9V6C8 4.34315 9.34315 3 11 3H13.1516C14.7247 3 16 4.27525 16 5.84835V9"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M12 16.4946V13.9946"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function MapPin({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="location"
      {...props}
    >
      <path
        d="M19 10.5C19 15.6421 13.4 21 12 21C10.6 21 5 15.6421 5 10.5C5 6.35786 8.13401 3 12 3C15.866 3 19 6.35786 19 10.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <circle
        cx="12"
        cy="10"
        r="3"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      {children}
    </svg>
  );
}

export function Menu({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="menu"
      {...props}
    >
      <path
        d="M4 5L20 5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M4 19L12 19"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M4 12H16"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function Minus({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="minus"
      {...props}
    >
      <path
        d="M5 12H19"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function Plus({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="plus"
      {...props}
    >
      <path
        d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 12H15"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 15V9"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function RotateCcw({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="refresh-ccw"
      {...props}
    >
      <path
        d="M20.9014 12C20.9014 16.968 16.8694 21 11.9014 21C6.93339 21 3.90039 15.996 3.90039 15.996M3.90039 15.996H7.96839M3.90039 15.996V20.496"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 11.7192C3 6.75124 6.996 2.71924 12 2.71924C18.003 2.71924 21 7.72324 21 7.72324M21 7.72324V3.22324M21 7.72324H17.004"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function Search({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="search"
      {...props}
    >
      <path
        d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5703 17.4329L20.4299 20.567"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function Settings2({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="settings-2"
      {...props}
    >
      <path
        d="M9 5L21.1153 5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M9 11.6204L21.1153 11.6204"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M9 18.2407L21.1153 18.2407"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <rect
        x="2.9707"
        y="3.5"
        width="3.25926"
        height="3.25926"
        rx="1.01852"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <rect
        x="2.9707"
        y="10.1204"
        width="3.25926"
        height="3.25926"
        rx="1.01852"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <rect
        x="2.9707"
        y="16.7407"
        width="3.25926"
        height="3.25926"
        rx="1.01852"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      {children}
    </svg>
  );
}

export function ShieldCheck({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="shield-1"
      {...props}
    >
      <path
        d="M18.5693 14.3944C17.63 17.2254 13.9583 19.7721 12.5522 20.6632C12.2124 20.8786 11.788 20.8787 11.4481 20.6633C10.0418 19.7722 6.36948 17.2256 5.43019 14.3946C4.74912 12.3418 5.06813 8.30411 5.11811 6.98186C5.1335 6.57471 5.38177 6.2158 5.75742 6.03326L11.5031 3.24153C11.8169 3.08903 12.1834 3.08903 12.4973 3.24151L18.2431 6.03305C18.6187 6.21559 18.867 6.5745 18.8824 6.98165C18.9324 8.3039 19.2504 12.3416 18.5693 14.3944Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M12 20L12 4"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function ShoppingBag({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="bag"
      {...props}
    >
      <path
        d="M3.05817 10.8734C2.43324 7.26794 6.99352 5.13172 9.53721 7.78729C10.9561 9.26857 13.3655 9.29391 14.7844 7.81263C17.267 5.22089 21.6313 7.45649 20.9233 10.9573L19.7484 16.7677C19.2507 19.2287 17.066 21.0001 14.5285 21.0001H9.43903C6.76683 21.0001 4.48337 19.0959 4.03186 16.491L3.05817 10.8734Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M15.6004 7.5V6.6C15.6004 4.61177 13.9886 3 12.0004 3C10.0122 3 8.40039 4.61178 8.40039 6.6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M15.5996 12V11.1"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M8.40039 12V11.1"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function SlidersHorizontal({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="filter-2"
      {...props}
    >
      <path
        d="M9.3 13.6669V17.8669C9.3 18.6366 9.7894 19.3212 10.5177 19.5702L13.9237 20.7346C14.3043 20.8647 14.7 20.5818 14.7 20.1796V13.6669C14.7 13.3315 14.7937 13.0029 14.9705 12.7179L19.2944 5.74899C20.0384 4.54991 19.176 3 17.7649 3H6.23514C4.824 3 3.96165 4.54991 4.70563 5.749L9.02951 12.7179C9.20632 13.0029 9.3 13.3315 9.3 13.6669Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <line
        x1="14.7727"
        y1="9.01721"
        x2="17.1988"
        y2="5.22723"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function Trash2({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="trash"
      {...props}
    >
      <path
        d="M5 9V17.5C5 19.9853 7.01472 22 9.5 22H14.5C16.9853 22 19 19.9853 19 17.5V9"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M20 8H13.12H9.94667H6.77333H4"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M7 6C7 4.34315 8.34315 3 10 3H14C15.6569 3 17 4.34315 17 6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M8.99998 17L9 13"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M15 17L15 13"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M12 17L12 13"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function Truck({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="truck"
      {...props}
    >
      <path
        d="M5.5 18.9928C4.11929 18.9928 3 17.8735 3 16.4928L3 12.9712L13 12.9713V8.45508L19 8.45508L21 11.9677V17.9928C21 18.5451 20.5523 18.9928 20 18.9928"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="square"
        strokeLinejoin="round"
      />
      <path
        d="M11 5.94604H5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M15.0007 8.20073V5C15.0007 3.89543 14.1052 3 13.0007 3H6.99219"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M20.5 12.9712H13"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M6 8.95679H3"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M10 18.9929H15"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M18.4141 17.5739C18.9861 18.1478 19.1573 19.0111 18.8477 19.761C18.5382 20.511 17.8089 21 17 21C16.1911 21 15.4618 20.511 15.1523 19.761C14.8427 19.0111 15.0139 18.1478 15.5859 17.5739C15.9608 17.1972 16.4695 16.9856 17 16.9856C17.5305 16.9856 18.0392 17.1972 18.4141 17.5739"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.4141 17.5739C9.98612 18.1478 10.1573 19.0111 9.84772 19.761C9.53818 20.511 8.80892 21 8 21C7.19108 21 6.46182 20.511 6.15228 19.761C5.84273 19.0111 6.01388 18.1478 6.5859 17.5739C6.96079 17.1972 7.46952 16.9856 8 16.9856C8.53048 16.9856 9.03921 17.1972 9.4141 17.5739"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function UserRound({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="profile-1"
      {...props}
    >
      <circle
        cx="12"
        cy="5"
        r="3"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M4 14.6364C4 12.6281 5.79086 11 8 11H16C18.2091 11 20 12.6281 20 14.6364V16C20 18.7614 17.5376 21 14.5 21H9.5C6.46243 21 4 18.7614 4 16V14.6364Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      {children}
    </svg>
  );
}

export function Wallet({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="wallet"
      {...props}
    >
      <path
        d="M3 12.45C3 10.2133 4.81325 8.40002 7.05 8.40002H15.5H16.95C19.1868 8.40002 21 10.2133 21 12.45V16.95C21 19.1868 19.1868 21 16.95 21H7.05C4.81325 21 3 19.1868 3 16.95V13.125V12.45Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M21 14H19C17.8954 14 17 14.8954 17 16C17 17.1046 17.8954 18 19 18H19.1429H21"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M7 12H12"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M3 14.7V10.0871C3 8.11507 4.17056 6.33115 5.97965 5.54617L11.7418 3.04596C12.3361 2.78808 13 3.22372 13 3.87159V8"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function X({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="close"
      {...props}
    >
      <path
        d="M7.00195 7.00195L16.9991 16.9991"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.00286 16.9991L17 7.00195"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {children}
    </svg>
  );
}

export function Share({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="share-2"
      {...props}
    >
      <circle
        cx="6.43478"
        cy="12"
        r="2.43478"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <circle
        cx="17.5656"
        cy="6.43478"
        r="2.43478"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M15 7.5L9 10.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <circle
        cx="2.43478"
        cy="2.43478"
        r="2.43478"
        transform="matrix(1 0 0 -1 15.1309 19.5)"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M15 16L9 13"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {children}
    </svg>
  );
}

export function Copy({
  size = 24,
  strokeWidth = 1.5,
  children,
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      data-astra-icon="copy"
      {...props}
    >
      <path
        d="M10.0859 21.0001H17.0002C19.2094 21.0001 21.0002 19.2092 21.0002 17.0001V13.328L21 9.50012C21 7.53996 19.411 5.95093 17.4508 5.95093H13.4917H10.0859C7.8768 5.95093 6.08594 7.74178 6.08594 9.95092V17.0001C6.08594 19.2092 7.8768 21.0001 10.0859 21.0001Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <path
        d="M6.87771 17.7541C4.73611 17.7541 3 16.018 3 13.8764V7C3 4.79086 4.79086 3 7 3H10.7019H12.4114C13.865 3 15.2043 3.78864 15.9094 5.05986L16.3714 5.89296"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      {children}
    </svg>
  );
}
