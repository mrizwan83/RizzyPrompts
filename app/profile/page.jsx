"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

import Profile from '@components/Profile';

const ProfilePage = () => {

    const [loaderVisible, setLoaderVisible] = useState(false);

    const { data: session } = useSession();
    const router = useRouter();
    const [posts, setPosts] = useState([]);

    // fetch data when page loads
    useEffect(() => {
        const fetchPosts = async () => {
            setLoaderVisible(true);
            try {
                const response = await fetch(`/api/users/${session?.user.id}/posts`);
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);
                setPosts(await response.json());
            } catch (error) {
                console.error("Error fetching posts:", error);
            } finally {
                setLoaderVisible(false);
            }
        }
        if (session?.user.id) {
            fetchPosts();
        }
    }, [session?.user?.id]);

    const handleEdit = (post) => {
        router.push(`/update-prompt?id=${post._id}`);
    }

    const handleDelete = async (post) => {
        const hasConfirmed = confirm("Are you sure you want to delete this prompt?");

        if (hasConfirmed) {
            try {
                const response = await fetch(`/api/prompt/${post._id.toString()}`, {
                    method: 'DELETE'
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);
                // remove the deleted post from frontend
                const filteredPosts = posts.filter((p) => p._id !== post._id);
                setPosts(filteredPosts);
            } catch (error) {
                console.error("Error deleting prompt:", error);
            }
        }
    }

    return (
        <Profile
            name="My"
            desc="Welcome to your personalized profile page"
            data={posts}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            loaderVisible={loaderVisible}
        />
    )
}

export default ProfilePage;
