'use client';

import {toast} from "sonner";
import type {ReactNode} from "react";
import {useEffect} from "react";

interface SuccessToastProps {
  success?: ReactNode;
}

function SuccessToast({success}: SuccessToastProps) {
  useEffect(() => {
    if (success) {
      toast.success(success);
    }
  }, [success])
  return <></>
}

export default SuccessToast
