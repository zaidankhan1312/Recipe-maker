import React from 'react';
import RecipeFeed from '../../components/feed/RecipeFeed';

const FeedPage = () => {
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <RecipeFeed />
    </div>
  );
};

export default FeedPage;