import React from 'react'
import { getTasks } from '../fetchers/helper'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle, ArrowRight } from "lucide-react"
import { Button } from '@/components/ui/button'

import Link from "next/link"

const TasksCard = () => {
  const tasks = getTasks()

  return (
    <div className="px-3">
      {tasks.length > 0 ? (
        <div className="flex flex-col space-y-4 p-4 border border-red-200 bg-red-50 rounded-lg">
          <div className="flex items-center justify-between space-x-4">
            <div className="flex items-start space-x-4">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-600">Attention Required</h3>
                <p className="text-red-600">
                  There {tasks.length === 1 ? 'is' : 'are'} {tasks.length} claim{tasks.length === 1 ? '' : 's'} that require your attention.
                </p>
              </div>
            </div>
            <div className="flex-shrink-0">
              <Button asChild size="lg" className="text-red-600 hover:bg-red-100 bg-white border border-red-600">
                <Link href="/dashboard/denials-management/work">
                  View <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-4 p-4 border border-green-200 bg-green-50 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-green-600">{"You're all set!"}</h3>
            <p className="text-green-600">
              Willow is handling all of your denials.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default TasksCard
