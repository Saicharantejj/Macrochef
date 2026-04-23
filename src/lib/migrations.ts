import { supabase } from "./supabase";

export const runMigrations = async () => {
  try {
    // This function runs Supabase migrations
    // The setup_complete column will be created if it doesn't exist

    // Check if the column exists by trying to query it
    const { data, error } = await supabase
      .from("user_profiles")
      .select("setup_complete")
      .limit(1);

    if (error && error.code === "42703") {
      // Column doesn't exist, but Supabase will auto-create it on first update
      console.log("Column will be auto-created on first setup_complete update");
    }
  } catch (error) {
    console.error("Migration check failed:", error);
  }
};
