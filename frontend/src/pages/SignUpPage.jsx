import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookmarkIcon, Eye, EyeOff } from "lucide-react";
import useSignUp from "../hooks/useSignUp";
import { Link } from "react-router";
import { signUpSchema } from "../lib/validationSchemas";

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { isPending, error, signupMutation } = useSignUp();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = (data) => {
    signupMutation(data);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 md:p-8"
      data-theme="forest"
    >
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">
        {/* SIGNUP FORM - LEFT SIDE */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">
          {/* LOGO */}
          <div className="mb-4 flex items-center justify-start gap-2">
            <BookmarkIcon className="size-9 text-primary" />
            <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Bookmarks
            </span>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-error mb-4">
              <span>{error.response?.data?.message || "Signup failed"}</span>
            </div>
          )}

          <div className="w-full">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-primary">
                    Create an Account
                  </h2>
                  <p className="text-sm opacity-70">
                    Start organizing your bookmarks today!
                  </p>
                </div>

                <div className="space-y-3">
                  {/* FULLNAME */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Full Name</span>
                    </label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      className={`input input-bordered w-full ${errors.fullName ? "input-error" : ""}`}
                      {...register("fullName")}
                    />
                    {errors.fullName && (
                      <span className="text-error text-xs mt-1">
                        {errors.fullName.message}
                      </span>
                    )}
                  </div>

                  {/* EMAIL */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Email</span>
                    </label>
                    <input
                      type="email"
                      placeholder="john@gmail.com"
                      className={`input input-bordered w-full ${errors.email ? "input-error" : ""}`}
                      {...register("email")}
                    />
                    {errors.email && (
                      <span className="text-error text-xs mt-1">
                        {errors.email.message}
                      </span>
                    )}
                  </div>

                  {/* PASSWORD */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Password</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter Password"
                        className={`input input-bordered w-full pr-10 ${errors.password ? "input-error" : ""}`}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <p className="text-xs opacity-70 mt-1">
                      Password must be at least 6 characters long
                    </p>
                    {errors.password && (
                      <span className="text-error text-xs mt-1">
                        {errors.password.message}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  className="btn btn-primary w-full"
                  type="submit"
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <span className="loading loading-spinner loading-xs"></span>
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>

                <div className="text-center mt-4">
                  <p className="text-sm">
                    Already have an account?{" "}
                    <Link
                      to="/login"
                      className="text-primary hover:underline font-semibold"
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT SIDE - DECORATIVE */}
        <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/5 items-center justify-center">
          <div className="max-w-md p-8 text-center space-y-6">
            <BookmarkIcon className="size-24 text-primary mx-auto opacity-20" />
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">
                Your bookmarks, organized
              </h2>
              <p className="opacity-70">
                Save, tag, and search your favorite links — all in one place.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
