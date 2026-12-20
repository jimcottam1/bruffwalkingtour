package com.example.bruffwalkingtour

data class TourWaypoint(
    val id: String,
    val name: String,
    /** How to walk here from the previous stop — shown in manual (no-GPS) mode. */
    val directions: String? = null,
    val description: String,
    val latitude: Double,
    val longitude: Double,
    val imageUrl: String? = null,
    /** Bundled fallback photo — a drawable resource name (path/extension ignored). */
    val localImage: String? = null,
    val audioUrl: String? = null,
    val historicalInfo: String? = null,
    val proximityRadius: Double = 20.0 // meters
)

data class WalkingTour(
    val id: String,
    val name: String,
    val description: String,
    val waypoints: List<TourWaypoint>,
    val estimatedDurationMinutes: Int,
    val difficulty: TourDifficulty = TourDifficulty.EASY,
    /** Opening text shown on the intro screen, before the list of stops. */
    val intro: TourSection? = null,
    /** Closing text shown on the completion screen. */
    val conclusion: TourSection? = null
)

/** A titled block of prose; paragraphs in [body] are separated by blank lines. */
data class TourSection(
    val title: String,
    val body: String
)

enum class TourDifficulty {
    EASY, MODERATE, CHALLENGING
}

data class NavigationInstruction(
    val direction: String,
    val distance: String,
    val estimatedTime: String
)