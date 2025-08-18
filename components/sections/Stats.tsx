/**
 * Stats Section Component for China Wholesale Website
 * 
 * Displays key statistics and metrics with animated counters
 * Data is fetched from API with automatic fallbacks
 * 
 * @author China Wholesale Dev Team
 * @version 1.0.0
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Package, 
  Clock, 
  Star, 
  Globe, 
  Shield 
} from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { useIntersectionObserver, useCounterAnimation } from '@/hooks/useIntersectionObserver';
import { useStatistics } from '@/hooks/useStatistics';

// Statistics configuration (icons, colors, formatting)
const statsConfig = [
  {
    key: 'totalClients' as const,
    icon: Users,
    suffix: '+',
    label: 'Happy Clients',
    description: 'Businesses trust our services',
    color: 'text-blue-600',
  },
  {
    key: 'ordersDelivered' as const,
    icon: Package,
    suffix: 'K+',
    label: 'Orders Delivered', 
    description: 'Successfully completed projects',
    color: 'text-green-600',
    formatValue: (value: number) => Math.floor(value / 1000), // Convert to K format
  },
  {
    key: 'averageDelivery' as const,
    icon: Clock,
    suffix: ' Days',
    label: 'Average Delivery',
    description: 'From China to Bangladesh',
    color: 'text-orange-600',
  },
  {
    key: 'clientSatisfaction' as const,
    icon: Star,
    suffix: '%',
    label: 'Client Satisfaction',
    description: 'Excellent service rating',
    color: 'text-yellow-600',
  },
  {
    key: 'verifiedSuppliers' as const,
    icon: Globe,
    suffix: '+',
    label: 'Verified Suppliers',
    description: 'Trusted manufacturing partners',
    color: 'text-purple-600',
  },
  {
    key: 'qualityGuarantee' as const,
    icon: Shield,
    suffix: '%',
    label: 'Quality Guaranteed',
    description: 'Products meet specifications',
    color: 'text-red-600',
  },
];

/**
 * Animated Counter Component for Stats
 */
interface AnimatedStatProps {
  value: number;
  suffix: string;
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  delay?: number;
}

const AnimatedStat: React.FC<AnimatedStatProps> = ({
  value,
  suffix,
  label,
  description,
  icon: Icon,
  color,
  delay = 0,
}) => {
  const { ref, count } = useCounterAnimation(value, 2000, {
    threshold: 0.3,
    triggerOnce: true,
  });

  return (
    <motion.div
      ref={ref as any}
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay }}
      className="text-center group"
    >
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-soft border border-gray-100 dark:border-gray-700 hover:shadow-medium dark:hover:shadow-xl transition-all duration-300">
        {/* Icon */}
        <div className={`inline-flex items-center justify-center w-16 h-16 ${color} dark:text-blue-400 bg-current/10 dark:bg-current/20 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-8 h-8" />
        </div>

        {/* Value */}
        <div className="text-4xl lg:text-5xl font-bold text-brand-secondary dark:text-white mb-2">
          {Math.floor(count)}{suffix}
        </div>

        {/* Label */}
        <h3 className="text-lg font-semibold text-brand-secondary dark:text-white mb-2">
          {label}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          {description}
        </p>
      </div>
    </motion.div>
  );
};

export const Stats: React.FC = () => {
  const { ref, isInView } = useIntersectionObserver({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Fetch statistics from API with fallbacks
  const { statistics, loading, error, lastUpdated } = useStatistics({
    autoFetch: true,
    refreshInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  return (
    <section ref={ref} className="section bg-gray-50 dark:bg-gray-900/50">
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-brand-secondary dark:text-white mb-6">
            Our <span className="text-gradient">Track Record</span>
          </h2>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Numbers that speak for themselves. See why businesses across Bangladesh trust us for their sourcing needs.
          </p>
          
          {/* Loading indicator */}
          {loading && (
            <div className="mt-4 flex items-center justify-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <div className="w-4 h-4 border-2 border-brand-primary dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              <span>Updating statistics...</span>
            </div>
          )}
          
          {/* Last updated timestamp */}
          {lastUpdated && !loading && (
            <div className="mt-4 text-xs text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {statsConfig.map((config, index) => {
            const rawValue = statistics[config.key];
            const displayValue = config.formatValue ? config.formatValue(rawValue) : rawValue;
            
            return (
              <AnimatedStat
                key={config.key}
                value={displayValue}
                suffix={config.suffix}
                label={config.label}
                description={config.description}
                icon={config.icon}
                color={config.color}
                delay={index * 0.1}
              />
            );
          })}
        </div>

        {/* Achievement Banner */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16"
        >
          <div className="bg-gradient-to-r from-brand-primary to-red-600 rounded-2xl p-8 lg:p-12 text-center text-white">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={isInView ? { scale: 1 } : { scale: 0.8 }}
              transition={{ duration: 0.6, delay: 1.0 }}
            >
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                Join the Success Stories
              </h3>
              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                Be part of our growing community of successful businesses who have transformed their sourcing with China Wholesale.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-white text-brand-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200">
                  Start Your Project
                </button>
                <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-brand-primary transition-all duration-200">
                  View Case Studies
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Stats; 