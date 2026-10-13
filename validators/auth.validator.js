import { z } from "zod";
import { addressSchema } from "./address.validator";

const requiredString = (label) =>
    z
        .string({
            error: (issue) =>
                issue.input === undefined
                    ? `${label} is required`
                    : `${label} must be a string`,
        })
        .trim()
        .min(1, { error: `${label} is required`, abort: true });

const userSchema = z.object({
    first_name: requiredString("First name")
        .min(2, "First name must be at least 2 characters")
        .max(15, "First name cannot exceed 15 characters"),

    last_name: requiredString("Last name")
        .min(2, "Last name must be at least 2 characters")
        .max(15, "Last name cannot exceed 15 characters"),

    email: requiredString("Email")
        .min(2, "Email must be at least 2 characters")
        .max(30, "Email cannot exceed 30 characters")
        .pipe(z.email("Please enter a valid email address")),

    password: requiredString("Password")
        .min(6, "Password must be at least 6 characters")
        .max(15, "Password cannot exceed 15 characters"),

    phone: requiredString("Phone")
        .min(10, "Phone must be at least 10 characters")
        .max(15, "Phone cannot exceed 15 characters")
        .regex(/^\d+$/, "Phone must contain only digits"),
}).extend(addressSchema.shape);

export { userSchema };
