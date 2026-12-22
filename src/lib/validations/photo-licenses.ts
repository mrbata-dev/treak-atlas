type PhotoLicense = {
  /** Shown in the photo credit. */
  name: string;
  /** Shown in the admin form when the name alone isn't clear. */
  label?: string;
  url?: string;
  needsSource: boolean;
};

const creativeCommons = (kind: "by" | "by-sa", version: string) => ({
  name: `CC ${kind.toUpperCase()} ${version}`,
  url: `https://creativecommons.org/licenses/${kind}/${version}`,
  needsSource: true,
});

/** Non-commercial and no-derivatives licences are left out: we crop photos. */
export const photoLicenses: PhotoLicense[] = [
  {
    name: "used with permission",
    label: "My own photo, or used with permission",
    needsSource: false,
  },
  creativeCommons("by-sa", "4.0"),
  creativeCommons("by", "4.0"),
  creativeCommons("by-sa", "3.0"),
  creativeCommons("by", "3.0"),
  creativeCommons("by-sa", "2.0"),
  creativeCommons("by", "2.0"),
  {
    name: "CC0",
    url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    needsSource: true,
  },
];
