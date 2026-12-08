import { privateMetadata } from "@/lib/seo";
import { MyProfile } from "@/features/profile/profile-screen";

export const metadata = privateMetadata("Profile");

export default function ProfilePage() {
    return <MyProfile />;
}
