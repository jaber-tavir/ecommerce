"use client";

import { useEffect, useState } from "react";
import { deleteCookie } from "cookies-next";
import { useRouter } from "next/navigation";

export default function Home() {
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    useEffect(() => {
        setLoading(false);

        ["token", "loginUser"].forEach((name) => deleteCookie(name));
        router.replace("/login");


    }, [loading]);


    return (
        <></>
    );
}
