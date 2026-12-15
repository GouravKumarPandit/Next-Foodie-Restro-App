import React from 'react'
import Login from '../../../components/auth/Login'

// Only allow redirects inside this site ("/checkout"), never to another website
// ("https://evil.com" or "//evil.com"), so a link can't send users away after login.
const getSafeRedirect = (value) => {
    if (typeof value !== "string") return "/";
    if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";

    return value;
};

async function page({ searchParams }) {
    // In Next 16, searchParams is a Promise, so it must be awaited
    const { redirect } = await searchParams;

    return (
        <>
            <Login redirectTo={getSafeRedirect(redirect)} />
        </>
    )
}

export default page
