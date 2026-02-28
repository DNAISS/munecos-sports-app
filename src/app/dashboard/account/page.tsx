'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { getAuth, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from '@/components/ui/skeleton';


// --- Profile Form ---
const profileFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
});
type ProfileFormValues = z.infer<typeof profileFormSchema>;

function ProfileForm() {
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<ProfileFormValues>();

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
      });
    }
  }, [user, reset]);
  
  if (userLoading) {
      return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </CardContent>
             <CardFooter className="border-t px-6 py-4">
                <Skeleton className="h-10 w-28" />
            </CardFooter>
        </Card>
      )
  }
  
  if (!user) return null;

  const onSubmit = async (data: ProfileFormValues) => {
    if (!firestore) return;
    setLoading(true);

    const userDocRef = doc(firestore, 'users', user.uid);
    
    updateDoc(userDocRef, {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
    }).then(() => {
        toast({
            title: "Profile Updated",
            description: "Your personal details have been updated successfully.",
        });
        reset(data); // Resets the "dirty" state
    }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: 'Could not update your profile details.',
        });
    }).finally(() => {
        setLoading(false);
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Update your personal details here.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" {...register('firstName')} />
              {errors.firstName && <p className="text-destructive text-sm mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" {...register('lastName')} />
              {errors.lastName && <p className="text-destructive text-sm mt-1">{errors.lastName.message}</p>}
            </div>
          </div>
           <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={user.email || ''} disabled />
               <p className="text-xs text-muted-foreground mt-1">Email address cannot be changed here.</p>
            </div>
          <div>
            <Label htmlFor="phone">Phone Number (Optional)</Label>
            <Input id="phone" {...register('phone')} />
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
            <Button type="submit" disabled={loading || !isDirty}>
                {loading ? "Saving..." : "Save Changes"}
            </Button>
        </CardFooter>
      </form>
    </Card>
  );
}


// --- Password Form ---
const passwordFormSchema = z.object({
    currentPassword: z.string().min(6, "Current password is required."),
    newPassword: z.string().min(6, "New password must be at least 6 characters."),
    confirmPassword: z.string().min(6, "Please confirm your new password."),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
});
type PasswordFormValues = z.infer<typeof passwordFormSchema>;


function PasswordForm() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset } = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordFormSchema)
    });

    const onSubmit = async (data: PasswordFormValues) => {
        setLoading(true);
        const auth = getAuth();
        const currentUser = auth.currentUser;

        if (!currentUser || !currentUser.email) {
            toast({ variant: "destructive", title: "Error", description: "Not authenticated." });
            setLoading(false);
            return;
        }

        const credential = EmailAuthProvider.credential(currentUser.email, data.currentPassword);
        
        try {
            await reauthenticateWithCredential(currentUser, credential);
            await updatePassword(currentUser, data.newPassword);
            toast({
                title: "Password Updated",
                description: "Your password has been changed successfully.",
            });
            reset();
        } catch (error: any) {
            console.error("Password update error:", error);
            let description = "An error occurred. Please try again.";
            if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                description = "The current password you entered is incorrect.";
            }
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: description,
            });
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your password. Make sure it's a strong one.</CardDescription>
            </CardHeader>
             <form onSubmit={handleSubmit(onSubmit)}>
                <CardContent className="space-y-4">
                    <div>
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <Input id="currentPassword" type="password" {...register("currentPassword")} />
                        {errors.currentPassword && <p className="text-destructive text-sm mt-1">{errors.currentPassword.message}</p>}
                    </div>
                     <div>
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input id="newPassword" type="password" {...register("newPassword")} />
                        {errors.newPassword && <p className="text-destructive text-sm mt-1">{errors.newPassword.message}</p>}
                    </div>
                     <div>
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input id="confirmPassword" type="password" {...register("confirmPassword")} />
                        {errors.confirmPassword && <p className="text-destructive text-sm mt-1">{errors.confirmPassword.message}</p>}
                    </div>
                </CardContent>
                <CardFooter className="border-t px-6 py-4">
                    <Button type="submit" disabled={loading}>
                        {loading ? "Updating..." : "Update Password"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}


// --- Danger Zone ---
function DangerZone() {
    // Note: Full account deletion requires a backend function to delete associated user data in Firestore/Storage.
    // This UI component only handles the auth user deletion for now.
    const { toast } = useToast();
    const auth = getAuth();
    
    const handleDelete = async () => {
        const user = auth.currentUser;
        if (user) {
            try {
                await user.delete();
                toast({
                    title: "Account Deleted",
                    description: "Your account has been permanently deleted.",
                });
                 // The useUser hook will handle redirecting to login.
            } catch (error: any) {
                console.error("Account deletion error:", error);
                let description = "An error occurred while deleting your account. For security, you may need to log in again before retrying.";
                 if(error.code === "auth/requires-recent-login"){
                     description = "This is a sensitive operation. Please log out and log back in before deleting your account.";
                 }
                toast({
                    variant: "destructive",
                    title: "Deletion Failed",
                    description: description,
                });
            }
        }
    };

    return (
        <Card className="border-destructive">
            <CardHeader>
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                <CardDescription>This action is irreversible. Please proceed with caution.</CardDescription>
            </CardHeader>
            <CardContent>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">Delete Account</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your authentication record.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            Yes, delete my account
                        </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    )
}

export default function AccountDetailsPage() {
  return (
    <div className="space-y-6">
      <ProfileForm />
      <Separator />
      <PasswordForm />
      <Separator />
      <DangerZone />
    </div>
  );
}
