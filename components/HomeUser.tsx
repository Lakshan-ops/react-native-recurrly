import { Image, Text, View } from "react-native";
import { useUser } from "@clerk/expo";

type ClerkUser = NonNullable<ReturnType<typeof useUser>["user"]>;

/** Best available name: full name, first name, username, then the email's local part. */
export const getDisplayName = (user: ClerkUser | null | undefined): string => {
  if (!user) return "";
  const name = user.fullName?.trim() || user.firstName?.trim() || user.username?.trim();
  if (name) return name;

  const localPart = user.primaryEmailAddress?.emailAddress.split("@")[0] ?? "";
  // "jane.doe+tag" -> "Jane Doe"
  return localPart
    .split("+")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const HomeUser = () => {
  const { user } = useUser();
  const name = getDisplayName(user);
  const initial = name.charAt(0).toUpperCase() || "R";

  return (
    <View className="home-user" accessible accessibilityLabel={`Signed in as ${name}`}>
      {user?.hasImage ? (
        <Image source={{ uri: user.imageUrl }} className="home-avatar" />
      ) : (
        <View className="home-avatar-fallback">
          <Text className="home-avatar-initial">{initial}</Text>
        </View>
      )}
      <Text className="home-user-name" numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
};

export default HomeUser;
