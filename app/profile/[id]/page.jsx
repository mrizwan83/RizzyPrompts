"use client";
import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

import Profile from '@components/Profile';

const ProfilePage = () => {
    const { id } = useParams();
    // get the name from the params
    const searchParams = useSearchParams();
    const userName = searchParams.get("name");
    const [loaderVisible, setLoaderVisible] = useState(false);

    const [posts, setPosts] = useState([]);
    // fetch data when page loads
    useEffect(() => {
        const fetchPosts = async () => {
            setLoaderVisible(true);
            try {
                const response = await fetch(`/api/users/${id}/posts`);
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);
                setPosts(await response.json());
            } catch (error) {
                console.error("Error fetching posts:", error);
            } finally {
                setLoaderVisible(false);
            }
        }
        if (id) fetchPosts();
    }, [id]);

    return (
        <Profile
            name={userName}
            desc={`Welcome to ${userName}'s personalized profile page. Immerse yourself in ${userName}'s imaginative world and discover a collection of inspiring prompts that will ignite your creativity.`}
            data={posts}
            loaderVisible={loaderVisible}
        />
    )
}

export default ProfilePage;
