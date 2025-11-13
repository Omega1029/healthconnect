/*
  # Add Insert Policy for Patient-Physician Junction

  1. Changes
    - Add policy allowing service role to insert patient-physician relationships
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'patient_physicians' AND policyname = 'Service role can manage patient-physician relationships'
  ) THEN
    CREATE POLICY "Service role can manage patient-physician relationships"
      ON patient_physicians FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
