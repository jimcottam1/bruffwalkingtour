package com.example.bruffwalkingtour

import android.view.View
import android.widget.TextView

/**
 * Shows a tour's intro or conclusion in a title + body pair of TextViews.
 * Both stay hidden when the tour has no such section.
 */
fun bindTourSection(section: TourSection?, title: TextView, body: TextView) {
    val visibility = if (section == null) View.GONE else View.VISIBLE
    title.visibility = visibility
    body.visibility = visibility
    if (section != null) {
        title.text = section.title
        body.text = section.body
    }
}
