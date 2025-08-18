/**
 * Client Logos Section Component for China Wholesale Website
 * 
 * Displays trusted client logos with infinite scrolling animation
 * Data fetched from API with fallback support
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { motion, useTransform, useScroll } from 'framer-motion';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { useClientLogos } from '@/hooks/useClientLogos';
import type { ClientData } from '@/utils/apiConfig';

// Client Logo Component for infinite scroll
interface ClientLogoProps {
  client: ClientData;
}

const ClientLogo: React.FC<ClientLogoProps> = ({ client }) => (
  <div className="flex-shrink-0 w-64 mx-6">
    <div className="bg-white dark:bg-gray-800/90 dark:backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg dark:hover:shadow-xl transition-all duration-300 text-center group hover:scale-105">
      {/* Logo */}
      {client.logoUrl ? (
        <img 
          src={client.logoUrl} 
          alt={client.name}
          className="w-16 h-16 mx-auto mb-4 rounded-lg object-contain"
        />
      ) : (
        <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-primary/80 text-white rounded-lg flex items-center justify-center text-xl font-bold mb-4 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-sm">
          {client.logo}
        </div>
      )}
      
      {/* Company Name */}
      <h3 className="font-semibold text-brand-secondary dark:text-gray-100 text-sm mb-2">
        {client.name}
      </h3>
      
      {/* Industry */}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {client.industry}
      </p>
    </div>
  </div>
);

export const ClientLogos: React.FC = () => {
  const { ref, isInView } = useIntersectionObserver({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Fetch client data from API with fallbacks
  const { clients, industries, loading } = useClientLogos({
    autoFetch: true,
    featured: false,
  });

  // Create extended arrays for seamless infinite scroll
  const extendedClients = useMemo(() => {
    if (clients.length === 0) return [];
    // Create 4 copies for smooth infinite scroll
    return [...clients, ...clients, ...clients, ...clients];
  }, [clients]);



  if (loading && clients.length === 0) {
    return (
      <section className="section bg-gray-50 dark:bg-gray-900">
        <div className="container text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-64 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-96 mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="section bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-brand-secondary dark:text-white mb-6">
            Trusted by <span className="bg-gradient-to-r from-brand-primary to-red-600 bg-clip-text text-transparent">200+ Businesses</span>
          </h2>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-100 max-w-3xl mx-auto leading-relaxed">
            From startups to established enterprises, businesses across Bangladesh rely on us for their sourcing needs.
          </p>
        </motion.div>

        {/* Infinite Scrolling Client Logos */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-16"
        >
          {/* Smooth Left to Right Infinite Scroll */}
          <div className="relative overflow-hidden">
            <motion.div
              className="flex"
              animate={{
                x: [0, -3200], // Move left continuously
              }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 80, // Much slower - 80 second loop
                  ease: "linear",
                },
              }}
            >
              {extendedClients.map((client, index) => (
                <ClientLogo 
                  key={`client-${index}`} 
                  client={client}
                />
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Industries Served */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center"
        >
          <h3 className="text-xl font-semibold text-brand-secondary dark:text-white mb-8">
            Industries We Serve
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {industries.map((sector, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                className="bg-white dark:bg-gray-800 px-6 py-3 rounded-full shadow-sm border border-gray-100 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-brand-primary hover:text-white dark:hover:bg-brand-primary transition-all duration-300 cursor-default"
              >
                {sector}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Testimonial Quote */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="text-center mt-16"
        >
          <blockquote className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 italic max-w-4xl mx-auto leading-relaxed">
            "China Wholesale has been our reliable sourcing partner for over two years. 
            Transparent, fast, and dependable."
          </blockquote>
          <cite className="block mt-4 text-brand-primary font-semibold">
            — Rahman Ahmed, CEO of M.S. Traders
          </cite>
        </motion.div>
      </div>
    </section>
  );
};

export default ClientLogos; 